# Từ điển dữ liệu TaskNest

Sinh từ các migration hiện tại; SQL là nguồn chuẩn. `NULL` nghĩa cột tùy chọn; các cột tham gia PRIMARY KEY luôn NOT NULL kể cả khi SQL không viết tường minh. Mọi DATETIME(6) được ghi theo UTC. Cột generated không được ghi trực tiếp từ JPA/DTO.

Xem [thiết kế và transaction nghiệp vụ](README.md) để hiểu quyền và bất biến ngoài phạm vi CHECK/FK.

## Database tasknest_identity

### service_metadata

Migration: [V1__initialize_service.sql](../../services/identity-service/src/main/resources/db/migration/V1__initialize_service.sql).

| Cột | Kiểu SQL | NULL | Mặc định / sinh tự động |
|---|---|---|---|
| `service_name` | `VARCHAR(64)` | Không | — |
| `initialized_at` | `TIMESTAMP(6)` | Không | CURRENT_TIMESTAMP(6) |

### users

Migration: [V2__create_domain_schema.sql](../../services/identity-service/src/main/resources/db/migration/V2__create_domain_schema.sql).

| Cột | Kiểu SQL | NULL | Mặc định / sinh tự động |
|---|---|---|---|
| `id` | `CHAR(36)` | Không | UUID v4 do backend sinh |
| `full_name` | `VARCHAR(100)` | Không | — |
| `email` | `VARCHAR(255)` | Không | — |
| `password_hash` | `VARCHAR(255)` | Không | — |
| `is_email_verified` | `BOOLEAN` | Không | FALSE |
| `email_verified_at` | `DATETIME(6)` | Có | — |
| `avatar_storage_key` | `VARCHAR(500)` | Có | — |
| `avatar_mime_type` | `VARCHAR(100)` | Có | — |
| `avatar_size_bytes` | `BIGINT` | Có | — |
| `version` | `BIGINT` | Không | 0 |
| `created_at` | `DATETIME(6)` | Không | CURRENT_TIMESTAMP(6) |
| `updated_at` | `DATETIME(6)` | Không | CURRENT_TIMESTAMP(6) |

### auth_sessions

Migration: [V2__create_domain_schema.sql](../../services/identity-service/src/main/resources/db/migration/V2__create_domain_schema.sql).

| Cột | Kiểu SQL | NULL | Mặc định / sinh tự động |
|---|---|---|---|
| `id` | `CHAR(36)` | Không | — |
| `user_id` | `CHAR(36)` | Không | — |
| `device_label` | `VARCHAR(255)` | Có | — |
| `user_agent` | `TEXT` | Có | — |
| `created_at` | `DATETIME(6)` | Không | — |
| `expires_at` | `DATETIME(6)` | Không | — |
| `last_seen_at` | `DATETIME(6)` | Không | — |
| `revoked_at` | `DATETIME(6)` | Có | — |
| `revocation_reason` | `VARCHAR(100)` | Có | — |

### refresh_tokens

Migration: [V2__create_domain_schema.sql](../../services/identity-service/src/main/resources/db/migration/V2__create_domain_schema.sql).

| Cột | Kiểu SQL | NULL | Mặc định / sinh tự động |
|---|---|---|---|
| `id` | `CHAR(36)` | Không | — |
| `session_id` | `CHAR(36)` | Không | — |
| `token_hash` | `BINARY(32)` | Không | — |
| `created_at` | `DATETIME(6)` | Không | — |
| `consumed_at` | `DATETIME(6)` | Có | — |
| `revoked_at` | `DATETIME(6)` | Có | — |
| `replaced_by_id` | `CHAR(36)` | Có | — |
| `active_session_id` | `CHAR(36)` | Có | GENERATED (CASE WHEN consumed_at IS NULL AND revoked_at IS NULL THEN session_id ELSE NULL END) STORED |

### account_tokens

Migration: [V2__create_domain_schema.sql](../../services/identity-service/src/main/resources/db/migration/V2__create_domain_schema.sql).

| Cột | Kiểu SQL | NULL | Mặc định / sinh tự động |
|---|---|---|---|
| `id` | `BIGINT` | Không | AUTO_INCREMENT |
| `user_id` | `CHAR(36)` | Không | — |
| `issue_source` | `VARCHAR(16)` | Không | OTHER (V3; REGISTER/RESEND/OTHER) |
| `purpose` | `VARCHAR(24)` | Không | — |
| `token_hash` | `BINARY(32)` | Không | — |
| `created_at` | `DATETIME(6)` | Không | — |
| `expires_at` | `DATETIME(6)` | Không | — |
| `used_at` | `DATETIME(6)` | Có | — |
| `revoked_at` | `DATETIME(6)` | Có | — |
| `active_user_id` | `CHAR(36)` | Có | GENERATED (CASE WHEN used_at IS NULL AND revoked_at IS NULL THEN user_id ELSE NULL END) STORED |

### auth_rate_limit_buckets

Migration: [V2__create_domain_schema.sql](../../services/identity-service/src/main/resources/db/migration/V2__create_domain_schema.sql).

| Cột | Kiểu SQL | NULL | Mặc định / sinh tự động |
|---|---|---|---|
| `action` | `VARCHAR(50)` | Không | — |
| `scope` | `VARCHAR(24)` | Không | — |
| `subject_hash` | `BINARY(32)` | Không | — |
| `window_start` | `DATETIME(6)` | Không | — |
| `window_end` | `DATETIME(6)` | Không | — |
| `request_count` | `INT` | Không | 1 |

### outbox_events

Migration: [V2__create_domain_schema.sql](../../services/identity-service/src/main/resources/db/migration/V2__create_domain_schema.sql).

| Cột | Kiểu SQL | NULL | Mặc định / sinh tự động |
|---|---|---|---|
| `event_id` | `CHAR(36)` | Không | — |
| `aggregate_type` | `VARCHAR(80)` | Không | — |
| `aggregate_id` | `VARCHAR(64)` | Không | — |
| `aggregate_version` | `BIGINT` | Không | — |
| `event_type` | `VARCHAR(120)` | Không | — |
| `schema_version` | `INT` | Không | 1 |
| `occurred_at` | `DATETIME(6)` | Không | — |
| `payload` | `JSON` | Không | — |
| `sensitive_payload` | `MEDIUMBLOB` | Có | — |
| `encryption_key_id` | `VARCHAR(100)` | Có | — |
| `correlation_id` | `CHAR(36)` | Có | — |
| `status` | `VARCHAR(16)` | Không | 'PENDING' |
| `available_at` | `DATETIME(6)` | Không | CURRENT_TIMESTAMP(6) |
| `attempts` | `INT` | Không | 0 |
| `locked_by` | `VARCHAR(100)` | Có | — |
| `locked_until` | `DATETIME(6)` | Có | — |
| `published_at` | `DATETIME(6)` | Có | — |
| `last_error_safe` | `VARCHAR(500)` | Có | — |

### processed_events

Migration: [V2__create_domain_schema.sql](../../services/identity-service/src/main/resources/db/migration/V2__create_domain_schema.sql).

| Cột | Kiểu SQL | NULL | Mặc định / sinh tự động |
|---|---|---|---|
| `consumer_name` | `VARCHAR(100)` | Không | — |
| `event_id` | `CHAR(36)` | Không | — |
| `event_type` | `VARCHAR(120)` | Không | — |
| `processed_at` | `DATETIME(6)` | Không | CURRENT_TIMESTAMP(6) |

## Database tasknest_work

### service_metadata

Migration: [V1__initialize_service.sql](../../services/work-service/src/main/resources/db/migration/V1__initialize_service.sql).

| Cột | Kiểu SQL | NULL | Mặc định / sinh tự động |
|---|---|---|---|
| `service_name` | `VARCHAR(64)` | Không | — |
| `initialized_at` | `TIMESTAMP(6)` | Không | CURRENT_TIMESTAMP(6) |

### projects

Migration: [V2__create_domain_schema.sql](../../services/work-service/src/main/resources/db/migration/V2__create_domain_schema.sql).

| Cột | Kiểu SQL | NULL | Mặc định / sinh tự động |
|---|---|---|---|
| `id` | `BIGINT` | Không | AUTO_INCREMENT |
| `owner_user_id` | `CHAR(36)` | Không | — |
| `manager_user_id` | `CHAR(36)` | Có | — |
| `name` | `VARCHAR(100)` | Không | — |
| `description` | `VARCHAR(500)` | Không | — |
| `avatar_storage_key` | `VARCHAR(500)` | Có | — |
| `avatar_mime_type` | `VARCHAR(100)` | Có | — |
| `avatar_size_bytes` | `BIGINT` | Có | — |
| `starts_on` | `DATE` | Không | — |
| `ends_on` | `DATE` | Không | — |
| `status` | `VARCHAR(12)` | Không | 'ACTIVE' |
| `archived_at` | `DATETIME(6)` | Có | — |
| `archived_by` | `CHAR(36)` | Có | — |
| `version` | `BIGINT` | Không | 0 |
| `created_at` | `DATETIME(6)` | Không | CURRENT_TIMESTAMP(6) |
| `updated_at` | `DATETIME(6)` | Không | CURRENT_TIMESTAMP(6) |
| `active_name` | `VARCHAR(100)` | Có | GENERATED (CASE WHEN status = 'ACTIVE' THEN TRIM(name) ELSE NULL END) STORED |

### project_memberships

Migration: [V2__create_domain_schema.sql](../../services/work-service/src/main/resources/db/migration/V2__create_domain_schema.sql).

| Cột | Kiểu SQL | NULL | Mặc định / sinh tự động |
|---|---|---|---|
| `project_id` | `BIGINT` | Không | — |
| `user_id` | `CHAR(36)` | Không | — |
| `specialty` | `VARCHAR(100)` | Có | — |
| `status` | `VARCHAR(10)` | Không | 'ACTIVE' |
| `joined_at` | `DATETIME(6)` | Không | — |
| `added_by` | `CHAR(36)` | Không | — |
| `removed_at` | `DATETIME(6)` | Có | — |
| `removed_by` | `CHAR(36)` | Có | — |

### project_invitation_links

Migration: [V2__create_domain_schema.sql](../../services/work-service/src/main/resources/db/migration/V2__create_domain_schema.sql).

| Cột | Kiểu SQL | NULL | Mặc định / sinh tự động |
|---|---|---|---|
| `id` | `BIGINT` | Không | AUTO_INCREMENT |
| `project_id` | `BIGINT` | Không | — |
| `public_code` | `CHAR(64)` | Không | — |
| `status` | `VARCHAR(10)` | Không | 'ACTIVE' |
| `created_by` | `CHAR(36)` | Không | — |
| `created_at` | `DATETIME(6)` | Không | — |
| `revoked_at` | `DATETIME(6)` | Có | — |
| `revocation_reason` | `VARCHAR(100)` | Có | — |
| `active_project_id` | `BIGINT` | Có | GENERATED (CASE WHEN status = 'ACTIVE' THEN project_id ELSE NULL END) STORED |

### project_invitations

Migration: [V2__create_domain_schema.sql](../../services/work-service/src/main/resources/db/migration/V2__create_domain_schema.sql).

| Cột | Kiểu SQL | NULL | Mặc định / sinh tự động |
|---|---|---|---|
| `id` | `BIGINT` | Không | AUTO_INCREMENT |
| `project_id` | `BIGINT` | Không | — |
| `invitee_user_id` | `CHAR(36)` | Không | — |
| `invited_by` | `CHAR(36)` | Không | — |
| `status` | `VARCHAR(12)` | Không | 'PENDING' |
| `created_at` | `DATETIME(6)` | Không | — |
| `expires_at` | `DATETIME(6)` | Không | — |
| `resolved_at` | `DATETIME(6)` | Có | — |
| `resolved_by` | `CHAR(36)` | Có | — |
| `pending_invitee_id` | `CHAR(36)` | Có | GENERATED (CASE WHEN status = 'PENDING' THEN invitee_user_id ELSE NULL END) STORED |

### project_join_requests

Migration: [V2__create_domain_schema.sql](../../services/work-service/src/main/resources/db/migration/V2__create_domain_schema.sql).

| Cột | Kiểu SQL | NULL | Mặc định / sinh tự động |
|---|---|---|---|
| `id` | `BIGINT` | Không | AUTO_INCREMENT |
| `project_id` | `BIGINT` | Không | — |
| `user_id` | `CHAR(36)` | Không | — |
| `invitation_link_id` | `BIGINT` | Không | — |
| `reason` | `VARCHAR(500)` | Có | — |
| `status` | `VARCHAR(12)` | Không | 'PENDING' |
| `created_at` | `DATETIME(6)` | Không | — |
| `resolved_at` | `DATETIME(6)` | Có | — |
| `resolved_by` | `CHAR(36)` | Có | — |
| `close_reason` | `VARCHAR(100)` | Có | — |
| `pending_user_id` | `CHAR(36)` | Có | GENERATED (CASE WHEN status = 'PENDING' THEN user_id ELSE NULL END) STORED |

### tasks

Migration: [V2__create_domain_schema.sql](../../services/work-service/src/main/resources/db/migration/V2__create_domain_schema.sql).

| Cột | Kiểu SQL | NULL | Mặc định / sinh tự động |
|---|---|---|---|
| `id` | `BIGINT` | Không | AUTO_INCREMENT |
| `project_id` | `BIGINT` | Không | — |
| `name` | `VARCHAR(100)` | Không | — |
| `normalized_name` | `VARCHAR(100)` | Có | GENERATED (TRIM(name)) STORED |
| `description` | `TEXT` | Có | — |
| `assignee_user_id` | `CHAR(36)` | Không | — |
| `created_by` | `CHAR(36)` | Không | — |
| `priority` | `VARCHAR(8)` | Không | 'MEDIUM' |
| `status` | `VARCHAR(16)` | Không | 'TODO' |
| `starts_on` | `DATE` | Không | — |
| `deadline_on` | `DATE` | Không | — |
| `estimated_seconds` | `BIGINT` | Không | — |
| `is_blocked` | `BOOLEAN` | Không | FALSE |
| `blocked_reason` | `TEXT` | Có | — |
| `latest_submission_id` | `BIGINT` | Có | — |
| `accepted_submission_id` | `BIGINT` | Có | — |
| `completed_at` | `DATETIME(6)` | Có | — |
| `cancelled_at` | `DATETIME(6)` | Có | — |
| `cancellation_reason` | `TEXT` | Có | — |
| `version` | `BIGINT` | Không | 0 |
| `created_at` | `DATETIME(6)` | Không | CURRENT_TIMESTAMP(6) |
| `updated_at` | `DATETIME(6)` | Không | CURRENT_TIMESTAMP(6) |

### task_submissions

Migration: [V2__create_domain_schema.sql](../../services/work-service/src/main/resources/db/migration/V2__create_domain_schema.sql).

| Cột | Kiểu SQL | NULL | Mặc định / sinh tự động |
|---|---|---|---|
| `id` | `BIGINT` | Không | AUTO_INCREMENT |
| `project_id` | `BIGINT` | Không | — |
| `task_id` | `BIGINT` | Không | — |
| `submission_no` | `INT` | Không | — |
| `submitted_by` | `CHAR(36)` | Không | — |
| `assignee_user_id` | `CHAR(36)` | Không | — |
| `result_note` | `TEXT` | Không | — |
| `deadline_on_snapshot` | `DATE` | Không | — |
| `submitted_at` | `DATETIME(6)` | Không | — |
| `decision` | `VARCHAR(10)` | Không | 'PENDING' |
| `reviewed_by` | `CHAR(36)` | Có | — |
| `reviewed_at` | `DATETIME(6)` | Có | — |
| `rejection_reason` | `TEXT` | Có | — |
| `pending_task_id` | `BIGINT` | Có | GENERATED (CASE WHEN decision = 'PENDING' THEN task_id ELSE NULL END) STORED |

### time_entry_locks

Migration: [V2__create_domain_schema.sql](../../services/work-service/src/main/resources/db/migration/V2__create_domain_schema.sql).

| Cột | Kiểu SQL | NULL | Mặc định / sinh tự động |
|---|---|---|---|
| `user_id` | `CHAR(36)` | Không | — |

### time_entries

Migration: [V2__create_domain_schema.sql](../../services/work-service/src/main/resources/db/migration/V2__create_domain_schema.sql).

| Cột | Kiểu SQL | NULL | Mặc định / sinh tự động |
|---|---|---|---|
| `id` | `BIGINT` | Không | AUTO_INCREMENT |
| `project_id` | `BIGINT` | Không | — |
| `task_id` | `BIGINT` | Không | — |
| `user_id` | `CHAR(36)` | Không | — |
| `source` | `VARCHAR(8)` | Không | — |
| `started_at` | `DATETIME(6)` | Không | — |
| `ended_at` | `DATETIME(6)` | Có | — |
| `manual_reason` | `TEXT` | Có | — |
| `created_by` | `CHAR(36)` | Không | — |
| `updated_by` | `CHAR(36)` | Không | — |
| `created_at` | `DATETIME(6)` | Không | CURRENT_TIMESTAMP(6) |
| `updated_at` | `DATETIME(6)` | Không | CURRENT_TIMESTAMP(6) |
| `version` | `BIGINT` | Không | 0 |
| `duration_microseconds` | `BIGINT` | Có | GENERATED (TIMESTAMPDIFF(MICROSECOND, started_at, ended_at)) STORED |
| `running_user_id` | `CHAR(36)` | Có | GENERATED (CASE WHEN ended_at IS NULL THEN user_id ELSE NULL END) STORED |

### time_entry_revisions

Migration: [V2__create_domain_schema.sql](../../services/work-service/src/main/resources/db/migration/V2__create_domain_schema.sql).

| Cột | Kiểu SQL | NULL | Mặc định / sinh tự động |
|---|---|---|---|
| `id` | `BIGINT` | Không | AUTO_INCREMENT |
| `time_entry_id` | `BIGINT` | Không | — |
| `revised_by` | `CHAR(36)` | Không | — |
| `before_started_at` | `DATETIME(6)` | Không | — |
| `before_ended_at` | `DATETIME(6)` | Có | — |
| `after_started_at` | `DATETIME(6)` | Không | — |
| `after_ended_at` | `DATETIME(6)` | Có | — |
| `reason` | `TEXT` | Không | — |
| `revised_at` | `DATETIME(6)` | Không | — |

### task_comments

Migration: [V2__create_domain_schema.sql](../../services/work-service/src/main/resources/db/migration/V2__create_domain_schema.sql).

| Cột | Kiểu SQL | NULL | Mặc định / sinh tự động |
|---|---|---|---|
| `id` | `BIGINT` | Không | AUTO_INCREMENT |
| `project_id` | `BIGINT` | Không | — |
| `task_id` | `BIGINT` | Không | — |
| `author_user_id` | `CHAR(36)` | Không | — |
| `body` | `TEXT` | Có | — |
| `created_at` | `DATETIME(6)` | Không | CURRENT_TIMESTAMP(6) |
| `edited_at` | `DATETIME(6)` | Có | — |
| `deleted_at` | `DATETIME(6)` | Có | — |
| `version` | `BIGINT` | Không | 0 |

### activity_logs

Migration: [V2__create_domain_schema.sql](../../services/work-service/src/main/resources/db/migration/V2__create_domain_schema.sql).

| Cột | Kiểu SQL | NULL | Mặc định / sinh tự động |
|---|---|---|---|
| `id` | `BIGINT` | Không | AUTO_INCREMENT |
| `project_id` | `BIGINT` | Không | — |
| `task_id` | `BIGINT` | Có | — |
| `actor_user_id` | `CHAR(36)` | Có | — |
| `action` | `VARCHAR(100)` | Không | — |
| `entity_type` | `VARCHAR(60)` | Không | — |
| `entity_id` | `VARCHAR(64)` | Không | — |
| `entity_version` | `BIGINT` | Có | — |
| `before_data` | `JSON` | Có | — |
| `after_data` | `JSON` | Có | — |
| `reason` | `TEXT` | Có | — |
| `created_at` | `DATETIME(6)` | Không | CURRENT_TIMESTAMP(6) |

### task_alerts

Migration: [V2__create_domain_schema.sql](../../services/work-service/src/main/resources/db/migration/V2__create_domain_schema.sql).

| Cột | Kiểu SQL | NULL | Mặc định / sinh tự động |
|---|---|---|---|
| `id` | `BIGINT` | Không | AUTO_INCREMENT |
| `project_id` | `BIGINT` | Không | — |
| `task_id` | `BIGINT` | Không | — |
| `alert_type` | `VARCHAR(20)` | Không | — |
| `submission_id` | `BIGINT` | Có | — |
| `dedupe_scope` | `BIGINT` | Có | GENERATED (COALESCE(submission_id, 0)) STORED |
| `observed_microseconds` | `BIGINT` | Có | — |
| `estimated_seconds_snapshot` | `BIGINT` | Có | — |
| `deadline_on_snapshot` | `DATE` | Có | — |
| `raised_at` | `DATETIME(6)` | Không | — |

### outbox_events

Migration: [V2__create_domain_schema.sql](../../services/work-service/src/main/resources/db/migration/V2__create_domain_schema.sql).

| Cột | Kiểu SQL | NULL | Mặc định / sinh tự động |
|---|---|---|---|
| `event_id` | `CHAR(36)` | Không | — |
| `aggregate_type` | `VARCHAR(80)` | Không | — |
| `aggregate_id` | `VARCHAR(64)` | Không | — |
| `aggregate_version` | `BIGINT` | Không | — |
| `event_type` | `VARCHAR(120)` | Không | — |
| `schema_version` | `INT` | Không | 1 |
| `occurred_at` | `DATETIME(6)` | Không | — |
| `payload` | `JSON` | Không | — |
| `sensitive_payload` | `MEDIUMBLOB` | Có | — |
| `encryption_key_id` | `VARCHAR(100)` | Có | — |
| `correlation_id` | `CHAR(36)` | Có | — |
| `status` | `VARCHAR(16)` | Không | 'PENDING' |
| `available_at` | `DATETIME(6)` | Không | CURRENT_TIMESTAMP(6) |
| `attempts` | `INT` | Không | 0 |
| `locked_by` | `VARCHAR(100)` | Có | — |
| `locked_until` | `DATETIME(6)` | Có | — |
| `published_at` | `DATETIME(6)` | Có | — |
| `last_error_safe` | `VARCHAR(500)` | Có | — |

### processed_events

Migration: [V2__create_domain_schema.sql](../../services/work-service/src/main/resources/db/migration/V2__create_domain_schema.sql).

| Cột | Kiểu SQL | NULL | Mặc định / sinh tự động |
|---|---|---|---|
| `consumer_name` | `VARCHAR(100)` | Không | — |
| `event_id` | `CHAR(36)` | Không | — |
| `event_type` | `VARCHAR(120)` | Không | — |
| `processed_at` | `DATETIME(6)` | Không | CURRENT_TIMESTAMP(6) |

## Database tasknest_notification

### service_metadata

Migration: [V1__initialize_service.sql](../../services/notification-service/src/main/resources/db/migration/V1__initialize_service.sql).

| Cột | Kiểu SQL | NULL | Mặc định / sinh tự động |
|---|---|---|---|
| `service_name` | `VARCHAR(64)` | Không | — |
| `initialized_at` | `TIMESTAMP(6)` | Không | CURRENT_TIMESTAMP(6) |

### recipient_contacts

Migration: [V2__create_domain_schema.sql](../../services/notification-service/src/main/resources/db/migration/V2__create_domain_schema.sql).

| Cột | Kiểu SQL | NULL | Mặc định / sinh tự động |
|---|---|---|---|
| `user_id` | `CHAR(36)` | Không | — |
| `email` | `VARCHAR(255)` | Không | — |
| `full_name` | `VARCHAR(100)` | Không | — |
| `is_email_verified` | `BOOLEAN` | Không | — |
| `source_version` | `BIGINT` | Không | — |
| `last_event_at` | `DATETIME(6)` | Không | — |

### notifications

Migration: [V2__create_domain_schema.sql](../../services/notification-service/src/main/resources/db/migration/V2__create_domain_schema.sql).

| Cột | Kiểu SQL | NULL | Mặc định / sinh tự động |
|---|---|---|---|
| `id` | `BIGINT` | Không | AUTO_INCREMENT |
| `recipient_user_id` | `CHAR(36)` | Không | — |
| `event_id` | `CHAR(36)` | Không | — |
| `event_type` | `VARCHAR(120)` | Không | — |
| `actor_user_id` | `CHAR(36)` | Có | — |
| `project_id` | `BIGINT` | Có | — |
| `task_id` | `BIGINT` | Có | — |
| `resource_type` | `VARCHAR(60)` | Không | — |
| `resource_id` | `VARCHAR(64)` | Không | — |
| `title` | `VARCHAR(255)` | Không | — |
| `body` | `TEXT` | Không | — |
| `created_at` | `DATETIME(6)` | Không | CURRENT_TIMESTAMP(6) |
| `read_at` | `DATETIME(6)` | Có | — |

### email_jobs

Migration: [V2__create_domain_schema.sql](../../services/notification-service/src/main/resources/db/migration/V2__create_domain_schema.sql).

| Cột | Kiểu SQL | NULL | Mặc định / sinh tự động |
|---|---|---|---|
| `id` | `BIGINT` | Không | AUTO_INCREMENT |
| `event_id` | `CHAR(36)` | Không | — |
| `recipient_user_id` | `CHAR(36)` | Không | — |
| `recipient_email` | `VARCHAR(255)` | Không | — |
| `event_type` | `VARCHAR(120)` | Không | — |
| `purpose` | `VARCHAR(24)` | Không | — |
| `notification_id` | `BIGINT` | Có | — |
| `template_key` | `VARCHAR(100)` | Không | — |
| `template_version` | `INT` | Không | 1 |
| `template_data` | `JSON` | Không | — |
| `sensitive_data` | `MEDIUMBLOB` | Có | — |
| `encryption_key_id` | `VARCHAR(100)` | Có | — |
| `status` | `VARCHAR(16)` | Không | 'QUEUED' |
| `attempt_count` | `INT` | Không | 0 |
| `next_attempt_at` | `DATETIME(6)` | Không | CURRENT_TIMESTAMP(6) |
| `locked_by` | `VARCHAR(100)` | Có | — |
| `locked_until` | `DATETIME(6)` | Có | — |
| `provider_message_id` | `VARCHAR(255)` | Có | — |
| `created_at` | `DATETIME(6)` | Không | CURRENT_TIMESTAMP(6) |
| `expires_at` | `DATETIME(6)` | Có | — |
| `accepted_at` | `DATETIME(6)` | Có | — |
| `delivered_at` | `DATETIME(6)` | Có | — |
| `last_error_safe` | `VARCHAR(500)` | Có | — |

### email_delivery_attempts

Migration: [V2__create_domain_schema.sql](../../services/notification-service/src/main/resources/db/migration/V2__create_domain_schema.sql).

| Cột | Kiểu SQL | NULL | Mặc định / sinh tự động |
|---|---|---|---|
| `id` | `BIGINT` | Không | AUTO_INCREMENT |
| `email_job_id` | `BIGINT` | Không | — |
| `attempt_no` | `INT` | Không | — |
| `started_at` | `DATETIME(6)` | Không | — |
| `finished_at` | `DATETIME(6)` | Có | — |
| `result` | `VARCHAR(24)` | Có | — |
| `provider_message_id` | `VARCHAR(255)` | Có | — |
| `error_code` | `VARCHAR(100)` | Có | — |
| `error_safe` | `VARCHAR(500)` | Có | — |

### email_provider_events

Migration: [V2__create_domain_schema.sql](../../services/notification-service/src/main/resources/db/migration/V2__create_domain_schema.sql).

| Cột | Kiểu SQL | NULL | Mặc định / sinh tự động |
|---|---|---|---|
| `dedupe_hash` | `BINARY(32)` | Không | — |
| `provider` | `VARCHAR(30)` | Không | 'BREVO' |
| `provider_event_id` | `VARCHAR(255)` | Có | — |
| `provider_message_id` | `VARCHAR(255)` | Không | — |
| `email_job_id` | `BIGINT` | Có | — |
| `event_type` | `VARCHAR(80)` | Không | — |
| `occurred_at` | `DATETIME(6)` | Không | — |
| `received_at` | `DATETIME(6)` | Không | CURRENT_TIMESTAMP(6) |

### outbox_events

Migration: [V2__create_domain_schema.sql](../../services/notification-service/src/main/resources/db/migration/V2__create_domain_schema.sql).

| Cột | Kiểu SQL | NULL | Mặc định / sinh tự động |
|---|---|---|---|
| `event_id` | `CHAR(36)` | Không | — |
| `aggregate_type` | `VARCHAR(80)` | Không | — |
| `aggregate_id` | `VARCHAR(64)` | Không | — |
| `aggregate_version` | `BIGINT` | Không | — |
| `event_type` | `VARCHAR(120)` | Không | — |
| `schema_version` | `INT` | Không | 1 |
| `occurred_at` | `DATETIME(6)` | Không | — |
| `payload` | `JSON` | Không | — |
| `sensitive_payload` | `MEDIUMBLOB` | Có | — |
| `encryption_key_id` | `VARCHAR(100)` | Có | — |
| `correlation_id` | `CHAR(36)` | Có | — |
| `status` | `VARCHAR(16)` | Không | 'PENDING' |
| `available_at` | `DATETIME(6)` | Không | CURRENT_TIMESTAMP(6) |
| `attempts` | `INT` | Không | 0 |
| `locked_by` | `VARCHAR(100)` | Có | — |
| `locked_until` | `DATETIME(6)` | Có | — |
| `published_at` | `DATETIME(6)` | Có | — |
| `last_error_safe` | `VARCHAR(500)` | Có | — |

### processed_events

Migration: [V2__create_domain_schema.sql](../../services/notification-service/src/main/resources/db/migration/V2__create_domain_schema.sql).

| Cột | Kiểu SQL | NULL | Mặc định / sinh tự động |
|---|---|---|---|
| `consumer_name` | `VARCHAR(100)` | Không | — |
| `event_id` | `CHAR(36)` | Không | — |
| `event_type` | `VARCHAR(120)` | Không | — |
| `processed_at` | `DATETIME(6)` | Không | CURRENT_TIMESTAMP(6) |

## Hồ sơ cá nhân (Identity V5)

- `users.job_title`: VARCHAR(100), mặc định chuỗi rỗng; chức danh tùy chọn.
- `users.bio`: VARCHAR(500), mặc định chuỗi rỗng; giới thiệu tùy chọn.
- `users.version`: khóa phiên bản hiện có, được kiểm tra khi cập nhật hồ sơ.
- `user_avatars`: khóa chính/khóa ngoại `user_id` trỏ `users.id`; `image_data` MEDIUMBLOB chứa PNG đã chuẩn hóa, giới hạn 5 MB. Thông tin khóa ảnh, MIME và dung lượng tiếp tục nằm ở users.
- Lưu ảnh trong MySQL giúp bản triển khai sinh viên dùng chung transaction/sao lưu, không cần dịch vụ lưu trữ mới. Cần tính dung lượng ảnh vào kế hoạch backup. API chỉ trả ảnh của người dùng hiện tại.
