-- ===== 关于我页面扩展（site_profile 加字段）=====
-- 执行时间：2026-12-28
-- 说明：为"关于我"页面扩展可编辑字段，全部增量，不影响已有数据。

alter table site_profile add column if not exists avatar text not null default '/static/blogs/img/avatar.jpg';
alter table site_profile add column if not exists signature text not null default '';
alter table site_profile add column if not exists about_site text not null default '';
alter table site_profile add column if not exists about_tags text not null default '';
alter table site_profile add column if not exists about_me text not null default '';
alter table site_profile add column if not exists hobbies text not null default '';
alter table site_profile add column if not exists recent text not null default '';
