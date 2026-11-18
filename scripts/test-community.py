#!/usr/bin/env python3
"""Verify team reputation through Gateway, Work, Flyway and disposable MySQL."""
import concurrent.futures
import http.server
import importlib.util
import json
import os
from pathlib import Path
import secrets
import subprocess
import tempfile
import threading
import time
import urllib.error
import urllib.parse
import urllib.request
import uuid

ROOT = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location("project_checks", ROOT / "scripts/test-project-foundation.py")
base = importlib.util.module_from_spec(spec)
spec.loader.exec_module(base)


class Identity(base.IdentityStub):
    def do_GET(self):
        if self.path.startswith("/internal/identity/profiles?"):
            ids = urllib.parse.parse_qs(urllib.parse.urlparse(self.path).query).get("ids", [""])[0].split(",")
            return self.reply([{"id": user, "fullName": {base.OWNER: "Trưởng đội", base.OTHER: "Khách hàng", base.MEMBER: "Lập trình viên"}.get(user, "Người xem")} for user in ids])
        if self.path.startswith("/internal/identity/invitation-recipient"):
            return self.reply({"id": base.MEMBER, "email": "member@example.test"})
        super().do_GET()

    def reply(self, body):
        self.send_response(200)
        self.send_header("Content-Type", "application/json")
        self.end_headers()
        self.wfile.write(json.dumps(body).encode())


def main():
    container = "tasknest-community-test-" + uuid.uuid4().hex[:8]
    password = secrets.token_hex(24)
    env = {**os.environ, "MYSQL_ROOT_PASSWORD": password, "MYSQL_DATABASE": "tasknest_work",
           "DB_HOST": "127.0.0.1", "DB_USERNAME": "root", "DB_PASSWORD": password, "DB_NAME": "tasknest_work",
           "CONFIG_USERNAME": "unused", "CONFIG_PASSWORD": password, "SCAFFOLD_SECURITY_PASSWORD": password,
           "RABBITMQ_USERNAME": "unused", "RABBITMQ_PASSWORD": password, "EUREKA_URL": "http://127.0.0.1:1/eureka/"}
    processes = []
    logs = []
    fake = http.server.ThreadingHTTPServer(("127.0.0.1", 0), Identity)
    threading.Thread(target=fake.serve_forever, daemon=True).start()
    work, gateway = base.free_port(), base.free_port()

    def sql(query):
        return base.command(["docker", "exec", "-i", container, "sh", "-c",
                             'MYSQL_PWD="$MYSQL_ROOT_PASSWORD" mysql -uroot -N -B tasknest_work'], input=query)

    def request(path, token="valid-owner", body=None, method=None, expected=200):
        headers = {"Content-Type": "application/json"}
        if token:
            headers["Authorization"] = "Bearer " + token
        req = urllib.request.Request(f"http://127.0.0.1:{gateway}{path}", headers=headers,
                                     data=json.dumps(body).encode() if body is not None else None, method=method)
        try:
            with urllib.request.urlopen(req, timeout=15) as response:
                code, result = response.status, json.load(response)
        except urllib.error.HTTPError as error:
            code, result = error.code, json.loads(error.read() or b"{}")
        assert code in (expected if isinstance(expected, tuple) else (expected,)), (path, expected, code, result)
        return result.get("data")

    with tempfile.TemporaryDirectory(prefix="tasknest-community-") as temporary:
        try:
            base.command(["docker", "run", "-d", "--name", container, "--tmpfs", "/var/lib/mysql",
                          "-p", "127.0.0.1::3306", "-e", "MYSQL_ROOT_PASSWORD", "-e", "MYSQL_DATABASE", "mysql:8.4"], env=env)
            for _ in range(90):
                try:
                    sql("SELECT 1;")
                    break
                except subprocess.CalledProcessError:
                    time.sleep(1)
            else:
                raise AssertionError("MySQL startup timeout")
            env["DB_PORT"] = base.command(["docker", "port", container, "3306/tcp"]).rsplit(":", 1)[1]
            for service, port in [("work-service", work), ("api-gateway", gateway)]:
                parent = "services" if service == "work-service" else "platform"
                java = str(Path(env["JAVA_HOME"]) / "bin/java") if env.get("JAVA_HOME") else "java"
                log = open(Path(temporary) / (service + ".log"), "w+")
                logs.append(log)
                args = [java, "-XX:ActiveProcessorCount=2", "-jar", str(ROOT / parent / service / "target" / (service + "-0.1.0-SNAPSHOT.jar")),
                        "--spring.config.import=", "--spring.cloud.config.enabled=false", "--spring.cloud.config.import-check.enabled=false",
                        "--spring.config.location=" + (ROOT / "infra/config-repo" / (service + ".yml")).as_uri(),
                        "--spring.application.name=" + service, "--server.address=127.0.0.1", "--server.port=" + str(port),
                        "--management.server.port=0", "--management.health.rabbit.enabled=false",
                        "--tasknest.events.publish-enabled=false", "--spring.rabbitmq.listener.simple.auto-startup=false",
                        "--tasknest.files.root=" + temporary + "/files"]
                if service == "work-service":
                    args += ["--eureka.client.enabled=true", "--eureka.client.service-url.defaultZone=http://127.0.0.1:" + str(fake.server_port) + "/eureka/"]
                else:
                    args += ["--eureka.client.enabled=false",
                             f"--spring.cloud.discovery.client.simple.instances.identity-service[0].uri=http://127.0.0.1:{fake.server_port}",
                             f"--spring.cloud.discovery.client.simple.instances.work-service[0].uri=http://127.0.0.1:{work}"]
                process = subprocess.Popen(args, env=env, stdout=log, stderr=subprocess.STDOUT)
                processes.append(process)
                health = "/api/work/status" if service == "work-service" else "/api/status"
                for _ in range(100):
                    if process.poll() is not None:
                        raise AssertionError(service + " exited")
                    try:
                        urllib.request.urlopen(f"http://127.0.0.1:{port}{health}", timeout=2).close()
                        break
                    except OSError:
                        time.sleep(.4)
                else:
                    raise AssertionError(service + " startup timeout")

            public = "/api/work/community"
            request(public + "/teams", token=None)
            request(public + "/me", token=None, expected=401)
            professional = public + "/profile"
            outsider_profile = public + "/members/" + base.OUTSIDER
            request(professional, token=None, expected=401)
            assert request(professional, token="valid-outsider")["configured"] is False
            request(outsider_profile, token=None, expected=404)
            profile_body = {
                "headline": "Full-stack Developer · React & Java",
                "about": "Phát triển ứng dụng web và hỗ trợ đội triển khai sản phẩm.",
                "location": "Hà Nội · Từ xa", "experienceYears": 2,
                "skills": ["React", "Java", "MySQL"], "desiredRoles": ["Full-stack Developer"],
                "collaborationModes": ["PROJECT", "PART_TIME"], "availability": "LOOKING_FOR_TEAM",
                "weeklyHours": 20, "githubUrl": "https://github.com/example", "linkedinUrl": None,
                "websiteUrl": None, "portfolioItems": [{"title": "Website quản lý lịch hẹn", "role": "Phát triển API",
                    "description": "Thiết kế cơ sở dữ liệu và API cho sản phẩm.", "url": "https://example.test/product"}],
                "isPublic": False,
            }
            private = request(professional, token="valid-outsider", body=profile_body, method="PUT")
            assert private["version"] == 0 and private["configured"] is True
            request(outsider_profile, token=None, expected=404)
            public_body = {**profile_body, "isPublic": True, "version": 0, "userId": base.OWNER}
            request(professional, token="valid-outsider", body=public_body, method="PUT")
            shared = request(outsider_profile, token=None)
            assert shared["professional"]["headline"] == profile_body["headline"]
            assert shared["teams"] == [] and "email" not in json.dumps(shared)
            request(public + "/likes/MEMBER/" + base.OUTSIDER, token="valid-other", body={"value": True}, method="PUT")
            assert request(outsider_profile, token=None)["likes"] == 1
            request(professional, token="valid-outsider", body={**profile_body, "githubUrl": "javascript:alert(1)", "version": 1}, method="PUT", expected=400)
            request(professional, token="valid-outsider", body={**profile_body, "headline": " ", "isPublic": True, "version": 1}, method="PUT", expected=400)
            request(professional, token="valid-outsider", body={**profile_body, "version": 0}, method="PUT", expected=409)
            request(professional, token="valid-outsider", body={**profile_body, "version": 1}, method="PUT")
            request(outsider_profile, token=None, expected=404)
            def save_profile(_):
                return request(professional, token="valid-outsider", body={**profile_body, "isPublic": True, "version": 2}, method="PUT", expected=(200,409))
            with concurrent.futures.ThreadPoolExecutor(max_workers=2) as pool:
                saves = list(pool.map(save_profile, range(2)))
            assert sum(result is not None for result in saves) == 1
            assert request(professional, token="valid-outsider")["version"] == 3
            team = request(public + "/teams", body={"name": "Đội phát triển TaskNest", "description": "Xây dựng ứng dụng theo yêu cầu khách hàng.", "skills": "Java, React", "acceptingWork": True}, expected=201)
            profile = public + "/teams/" + str(team)
            assert request(profile, token=None)["members"][0]["display_name"] == "Trưởng đội"
            request(profile, body={"name": "Giả mạo", "description": "Không có quyền sửa hồ sơ đội.", "skills": "", "acceptingWork": True, "version": 0}, method="PUT", token="valid-outsider", expected=403)
            request(profile + "/invitations", body={"email": "member@example.test"})
            request(profile + "/invitation", token="valid-member", body={"value": True}, method="PUT")
            request(profile + "/invitation", token="valid-member", body={"value": True}, method="PUT")
            assert len(request(profile, token=None)["members"]) == 2

            def like(_):
                request(public + "/likes/TEAM/" + str(team), token="valid-outsider", body={"value": True}, method="PUT")
            with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
                list(pool.map(like, range(6)))
            assert request(profile, token=None)["likes"] == 1
            request(public + "/likes/TEAM/" + str(team), token="valid-outsider", body={"value": False}, method="PUT")
            assert request(profile, token=None)["likes"] == 0
            request(public + "/likes/MEMBER/" + base.MEMBER, token="valid-other", body={"value": True}, method="PUT")
            assert request(public + "/members/" + base.MEMBER, token=None)["likes"] == 1

            project = request("/api/work/projects", body={"name": "Dự án khách hàng riêng tư", "description": "Bàn giao website quản lý lịch hẹn cho khách hàng.", "startsOn": "2026-11-01", "endsOn": "2027-01-01"}, expected=201)["id"]
            sql(f"INSERT INTO project_memberships(project_id,user_id,status,joined_at,added_by) VALUES({project},'{base.OTHER}','ACTIVE',UTC_TIMESTAMP(6),'{base.OWNER}'),({project},'{base.MEMBER}','ACTIVE',UTC_TIMESTAMP(6),'{base.OWNER}');")
            reputation = f"/api/work/projects/{project}/reputation"
            request(reputation, body={"teamId": team, "customerId": base.MEMBER}, method="PUT", expected=409)
            request(reputation, body={"teamId": team, "customerId": base.OTHER}, method="PUT")
            request(reputation + "/decline", token="valid-other", body={}, method="PUT")
            assert request(reputation)["configured"] is False
            request(reputation, body={"teamId": team, "customerId": base.OTHER}, method="PUT")
            review = {"quality": 5, "schedule": 4, "communication": 5, "support": 4, "comment": "Đội bàn giao đầy đủ và phối hợp tốt.", "wouldRehire": True}
            request(reputation + "/review", token="valid-other", body=review, method="PUT", expected=409)
            request(reputation + "/accept", token="valid-outsider", body={}, method="PUT", expected=404)
            request(reputation + "/accept", token="valid-other", body={}, method="PUT")
            request(reputation + "/complete", token="valid-other", body={"publishProject": False}, method="PUT", expected=409)
            tasks = f"/api/work/projects/{project}/tasks"
            task = request(tasks, body={"title": "Bàn giao website lịch hẹn", "description": "Hoàn thiện và kiểm thử sản phẩm.", "assigneeId": base.MEMBER, "priority": "HIGH", "startsOn": "2026-11-18", "deadlineOn": "2026-12-01", "estimatedSeconds": 3600}, expected=201)
            request(f"{tasks}/{task}/start", token="valid-member", body={"version": 0}, method="PUT")
            request(f"{tasks}/{task}/status", token="valid-member", body={"version": 1, "status": "REVIEW", "confirmed": False, "note": "Đã kiểm thử và bàn giao.", "resultUrl": "https://example.test/product"}, method="PUT")
            request(f"{tasks}/{task}/status", body={"version": 2, "status": "DONE", "confirmed": True}, method="PUT")
            request(reputation + "/complete", body={"publishProject": True}, method="PUT", expected=403)
            request(reputation + "/complete", token="valid-other", body={"publishProject": False}, method="PUT")
            request(reputation + "/review", body=review, method="PUT", expected=403)
            request(reputation + "/review", token="valid-other", body=review, method="PUT")
            request(reputation + "/review", token="valid-other", body=review, method="PUT", expected=409)
            request(reputation + "/reply", body={"comment": "Cảm ơn khách hàng đã tin tưởng.", "version": 0}, method="PUT")
            request(reputation + "/reply", body={"comment": "Phiên bản cũ", "version": 0}, method="PUT", expected=409)
            request(reputation + "/review", token="valid-other", body={**review, "comment": "Đã nhận đủ tài liệu và sản phẩm.", "version": 1}, method="PUT")
            request(reputation + "/recognitions", token="valid-other", body={"userId": base.OWNER, "comment": "Không có đóng góp được ghi nhận", "strengths": ["SUPPORT"]}, method="PUT", expected=404)
            recognition = {"userId": base.MEMBER, "comment": "Chủ động xử lý vấn đề và hỗ trợ tận tình.", "strengths": ["PROBLEM_SOLVING", "SUPPORT"]}
            request(reputation + "/recognitions", token="valid-other", body=recognition, method="PUT")
            request(reputation + "/recognitions", token="valid-other", body=recognition, method="PUT")
            final = request(profile, token=None)
            assert float(final["rating"]) == 4.5 and final["review_count"] == 1 and final["completed_projects"] == 1, final
            assert final["reviews"][0]["project_public_name"] is None
            assert "Dự án khách hàng riêng tư" not in json.dumps(final, ensure_ascii=False)
            member = request(public + "/members/" + base.MEMBER, token=None)
            assert member["recognitionCount"] == 1 and member["recognitions"][0]["project_public_name"] is None
            assert len(request(reputation + "/history")) == 3
            request(reputation + "/history", token="valid-outsider", expected=404)
            # A customer's removed project membership must revoke review access immediately.
            sql(f"UPDATE project_memberships SET status='REMOVED',removed_at=UTC_TIMESTAMP(6),removed_by='{base.OWNER}' WHERE project_id={project} AND user_id='{base.OTHER}';")
            request(reputation + "/review", token="valid-other", body={**review, "version": 2}, method="PUT", expected=404)
            print("PASS real MySQL migrations, professional profile editing, public/private visibility, standalone member likes, safe portfolio links, concurrent profile edits, team invitations, verified reviews, contribution snapshots and project privacy.")
        except Exception:
            for log in logs:
                log.flush()
                log.seek(0)
                print(log.read()[-10000:])
            raise
        finally:
            for process in processes:
                process.terminate()
            for process in processes:
                try:
                    process.wait(timeout=10)
                except subprocess.TimeoutExpired:
                    process.kill()
                    process.wait()
            for log in logs:
                log.close()
            fake.shutdown()
            subprocess.run(["docker", "rm", "-f", container], capture_output=True)


if __name__ == "__main__":
    main()
