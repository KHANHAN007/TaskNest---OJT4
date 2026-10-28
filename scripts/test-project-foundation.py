#!/usr/bin/env python3
"""Project writes through Gateway + Work + isolated MySQL. Identity is a contract stub.
Never reads .env, changes live containers, or sends email. Build the two JARs with Java 21 first.
"""
import concurrent.futures
import http.server
import json
import os
from pathlib import Path
import secrets
import socket
import subprocess
import tempfile
import threading
import time
import urllib.error
import urllib.request
import uuid

ROOT = Path(__file__).resolve().parents[1]
OWNER = '00000000-0000-4000-8000-000000000001'
OTHER = '00000000-0000-4000-8000-000000000002'


def command(args, **kwargs):
    return subprocess.run(args, check=True, capture_output=True, text=True, timeout=90, **kwargs).stdout.strip()


def free_port():
    with socket.socket() as sock:
        sock.bind(('127.0.0.1', 0))
        return sock.getsockname()[1]


class IdentityStub(http.server.BaseHTTPRequestHandler):
    registered = threading.Event()
    def log_message(self, *args):
        pass

    def do_GET(self):
        if self.path.startswith('/eureka/apps'):
            body = {'applications': {'versions__delta': '1', 'apps__hashcode': 'UP_1_', 'application': [{
                'name': 'IDENTITY-SERVICE', 'instance': [{'instanceId': 'fixture-identity', 'hostName': '127.0.0.1',
                    'app': 'IDENTITY-SERVICE', 'ipAddr': '127.0.0.1', 'status': 'UP', 'overriddenStatus': 'UNKNOWN',
                    'port': {'$': self.server.server_port, '@enabled': 'true'},
                    'securePort': {'$': 443, '@enabled': 'false'}, 'countryId': 1,
                    'dataCenterInfo': {'@class': 'com.netflix.appinfo.InstanceInfo$DefaultDataCenterInfo', 'name': 'MyOwn'},
                    'vipAddress': 'identity-service', 'secureVipAddress': 'identity-service', 'metadata': {}}]}]}}
            self.send_response(200)
            self.send_header('Content-Type', 'application/json')
            self.end_headers()
            self.wfile.write(json.dumps(body).encode())
            return
        token = self.headers.get('Authorization', '')
        status = 200 if token in ('Bearer valid-owner', 'Bearer valid-other', 'Bearer unverified') else 401
        if token == 'Bearer outage':
            status = 503
        body = {'success': status == 200, 'data': {'id': OTHER if token == 'Bearer valid-other' else OWNER,
                                                   'emailVerified': token != 'Bearer unverified'}}
        self.send_response(status)
        self.send_header('Content-Type', 'application/json')
        self.end_headers()
        self.wfile.write(json.dumps(body).encode())

    def do_POST(self):
        self.rfile.read(int(self.headers.get('Content-Length', '0')))
        if self.path == '/eureka/apps/WORK-SERVICE':
            self.registered.set()
            self.send_response(204)
        else:
            self.send_response(404)
        self.end_headers()

    def do_PUT(self):
        self.rfile.read(int(self.headers.get('Content-Length', '0')))
        self.send_response(200)
        self.end_headers()

    def do_DELETE(self):
        self.send_response(200)
        self.end_headers()


def main():
    container = 'tasknest-project-test-' + uuid.uuid4().hex[:8]
    processes = []
    password = secrets.token_hex(24)
    env = {**os.environ, 'MYSQL_ROOT_PASSWORD': password, 'MYSQL_DATABASE': 'tasknest_work',
           'DB_HOST': '127.0.0.1', 'DB_USERNAME': 'root', 'DB_PASSWORD': password, 'DB_NAME': 'tasknest_work',
           'CONFIG_USERNAME': 'unused', 'CONFIG_PASSWORD': password, 'SCAFFOLD_SECURITY_PASSWORD': password,
           'RABBITMQ_USERNAME': 'unused', 'RABBITMQ_PASSWORD': password, 'EUREKA_URL': 'http://127.0.0.1:1/eureka/'}
    fake = http.server.ThreadingHTTPServer(('127.0.0.1', 0), IdentityStub)
    threading.Thread(target=fake.serve_forever, daemon=True).start()

    def sql(query):
        return command(['docker', 'exec', '-i', container, 'sh', '-c',
                        'MYSQL_PWD="$MYSQL_ROOT_PASSWORD" mysql -uroot -N -B tasknest_work'], input=query)

    def request(port, token='valid-owner', body=None, path='/api/work/projects', method=None):
        headers = {'Content-Type': 'application/json'}
        if token is not None:
            headers['Authorization'] = 'Bearer ' + token
        req = urllib.request.Request(f'http://127.0.0.1:{port}' + path,
                                     data=json.dumps(body).encode() if body is not None else None, headers=headers, method=method)
        try:
            with urllib.request.urlopen(req, timeout=15) as result:
                return result.status, json.loads(result.read() or b'{}')
        except urllib.error.HTTPError as error:
            return error.code, json.loads(error.read() or b'{}')

    def payload(name):
        return {'name': name, 'description': 'Project integration test description',
                'startsOn': '2026-10-19', 'endsOn': '2026-11-15'}

    with tempfile.TemporaryDirectory(prefix='tasknest-project-check-') as temp:
        logs = []
        try:
            command(['docker', 'run', '-d', '--name', container, '--tmpfs', '/var/lib/mysql',
                     '-p', '127.0.0.1::3306', '-e', 'MYSQL_ROOT_PASSWORD', '-e', 'MYSQL_DATABASE', 'mysql:8.4'], env=env)
            for _ in range(90):
                try:
                    sql('SELECT 1;')
                    break
                except subprocess.CalledProcessError:
                    time.sleep(1)
            else:
                raise AssertionError('MySQL startup timed out')
            env['DB_PORT'] = command(['docker', 'port', container, '3306/tcp']).rsplit(':', 1)[1]

            def start(service, port, instances):
                parent = 'platform' if service == 'api-gateway' else 'services'
                jar = ROOT / parent / service / 'target' / (service + '-0.1.0-SNAPSHOT.jar')
                java = str(Path(env['JAVA_HOME']) / 'bin/java') if env.get('JAVA_HOME') else 'java'
                log = open(Path(temp) / (service + '.log'), 'w+')
                logs.append(log)
                args = [java, '-XX:ActiveProcessorCount=2', '-jar', str(jar), '--spring.config.import=',
                        '--spring.cloud.config.enabled=false', '--spring.cloud.config.import-check.enabled=false',
                        '--spring.application.name=' + service, '--server.address=127.0.0.1',
                        '--spring.config.location=' + (ROOT / 'infra/config-repo' / (service + '.yml')).as_uri(),
                        '--server.port=' + str(port), '--management.server.port=0',
                        '--management.health.rabbit.enabled=false',
                        '--management.endpoint.health.group.readiness.include=readinessState,db' if service == 'work-service'
                        else '--management.endpoint.health.probes.enabled=true']
                for name, target in instances.items():
                    args.append(f'--spring.cloud.discovery.client.simple.instances.{name}[0].uri=http://127.0.0.1:{target}')
                if service == 'work-service':
                    # Exercise real Eureka HTTP transport as well as the qualified Identity client.
                    # Giving Eureka the @LoadBalanced builder causes a bootstrap loop and no registration.
                    args += ['--eureka.client.enabled=true',
                             '--eureka.client.service-url.defaultZone=http://127.0.0.1:' + str(fake.server_port) + '/eureka/']
                else:
                    args.append('--eureka.client.enabled=false')
                process = subprocess.Popen(args, env=env, stdout=log, stderr=subprocess.STDOUT)
                processes.append(process)
                status_path = '/api/work/status' if service == 'work-service' else '/api/status'
                for _ in range(120):
                    if process.poll() is not None:
                        log.seek(0)
                        raise AssertionError(service + ' exited:\n' + log.read()[-9000:])
                    try:
                        if request(port, path=status_path)[0] == 200:
                            return
                    except (OSError, ValueError):
                        pass
                    time.sleep(.5)
                log.seek(0)
                raise AssertionError(service + ' startup timeout:\n' + log.read()[-9000:])

            work, gateway = free_port(), free_port()
            start('work-service', work, {'identity-service': fake.server_port})
            assert IdentityStub.registered.wait(15), 'Work did not register through direct Eureka HTTP transport'
            start('api-gateway', gateway, {'identity-service': fake.server_port, 'work-service': work})
            for port in (work, gateway):
                for token, expected in [(None, 401), ('revoked', 401), ('unverified', 403), ('outage', 503)]:
                    result = request(port, token, payload('Must not be created'))
                    assert result[0] == expected, (port, token, result)
            assert sql('SELECT COUNT(*) FROM projects;') == '0'
            result = request(gateway, body={**payload('  TaskNest integration  '), 'ownerUserId': OTHER, 'role': 'MANAGER'})
            assert result[0] == 201, result
            created = result[1]['data']
            assert created['ownerUserId'] == OWNER and created['role'] == 'OWNER'
            assert created['name'] == 'TaskNest integration' and created['version'] == 0
            assert sql("SELECT COUNT(*) FROM activity_logs WHERE action='PROJECT_CREATED';") == '1'
            assert sql('SELECT COUNT(*) FROM project_storage_usage WHERE limit_bytes=524288000 AND used_bytes=0 AND reserved_bytes=0;') == '1'
            assert sql('SELECT COUNT(*) FROM project_memberships WHERE user_id=\'' + OWNER + '\';') == '1'
            assert request(gateway, body=payload('tasknest integration'))[0] == 409
            assert request(gateway, 'valid-other', payload('TaskNest integration'))[0] == 201
            project_path = '/api/work/projects/' + str(created['id'])
            for port in (work, gateway):
                listed = request(port)
                assert listed[0] == 200 and [item['id'] for item in listed[1]['data']] == [created['id']], listed
                assert request(port, path=project_path)[1]['data']['version'] == 0
                assert request(port, 'valid-other', path=project_path)[0] == 404
                assert request(port, None)[0] == 401
            updated = request(gateway, body={**payload('Updated project'), 'version': 0}, path=project_path, method='PUT')
            assert updated[0] == 200 and updated[1]['data']['version'] == 1, updated
            assert request(gateway, path=project_path)[1]['data']['name'] == 'Updated project'
            assert request(gateway, body={**payload('Stale write'), 'version': 0}, path=project_path, method='PUT')[0] == 409
            # A removed owner must disappear from list and cannot read by guessing its ID.
            sql("UPDATE project_memberships SET status='REMOVED', removed_at=UTC_TIMESTAMP(6), removed_by=user_id WHERE project_id=" + str(created['id']))
            assert request(gateway)[1]['data'] == []
            assert request(gateway, path=project_path)[0] == 404
            sql("UPDATE project_memberships SET status='ACTIVE', removed_at=NULL, removed_by=NULL WHERE project_id=" + str(created['id']))
            assert request(gateway, body={**payload('Invalid dates'), 'endsOn': '2026-10-18'})[0] == 400
            assert request(gateway, body={**payload('Missing dates'), 'startsOn': None})[0] == 400
            assert request(gateway, body=payload('  '))[0] == 400
            with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool:
                results = list(pool.map(lambda _: request(gateway, body=payload('Concurrent unique project'))[0], range(8)))
            assert results.count(201) == 1 and results.count(409) == 7, results
            assert sql("SELECT COUNT(*) FROM projects WHERE name='Concurrent unique project';") == '1'
            # Force the second insert to fail and prove the first insert rolls back as well.
            sql("CREATE TRIGGER reject_test_membership BEFORE INSERT ON project_memberships FOR EACH ROW SIGNAL SQLSTATE '23000' SET MESSAGE_TEXT='intentional membership failure';")
            assert request(gateway, body=payload('Rollback proof'))[0] == 409
            assert sql("SELECT COUNT(*) FROM projects WHERE name='Rollback proof';") == '0'
            assert sql("SELECT COUNT(*) FROM activity_logs WHERE action='PROJECT_CREATED';") == '3'
            sql('DROP TRIGGER reject_test_membership;')
            assert sql('SELECT COUNT(*) FROM projects p LEFT JOIN project_memberships m ON m.project_id=p.id AND m.user_id=p.owner_user_id AND m.status=\'ACTIVE\' WHERE m.user_id IS NULL;') == '0'
            print('PASS: direct Eureka registration and qualified load-balanced Identity lookup.')
            print('PASS: scoped list/detail, removed membership exclusion, saved version persistence and stale update rejection.')
            print('PASS: Gateway + Work authentication boundary, validation, owner assignment, case-insensitive uniqueness, concurrent creation and transaction rollback.')
            print('Identity was a local contract stub; no live database or email service was used.')
        finally:
            for process in reversed(processes):
                process.terminate()
            for process in processes:
                try:
                    process.wait(timeout=15)
                except subprocess.TimeoutExpired:
                    process.kill()
                    process.wait()
            for log in logs:
                log.close()
            subprocess.run(['docker', 'rm', '-f', '-v', container], capture_output=True)
            fake.shutdown()


if __name__ == '__main__':
    main()
