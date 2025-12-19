/*
# 创建用户profiles和城市收藏表

1. 新建表
    - `profiles`
        - `id` (uuid, 主键, 引用 auth.users)
        - `openid` (text, 唯一)
        - `username` (text, 唯一)
        - `nickname` (text)
        - `avatar_url` (text)
        - `created_at` (timestamptz, 默认: now())
        - `updated_at` (timestamptz, 默认: now())
    
    - `favorite_cities`
        - `id` (uuid, 主键, 默认: gen_random_uuid())
        - `user_id` (uuid, 引用 profiles.id)
        - `city_name` (text, 城市名称)
        - `area_code` (text, 地区代码)
        - `is_current_location` (boolean, 是否当前位置)
        - `sort_order` (integer, 排序)
        - `created_at` (timestamptz, 默认: now())
        - 唯一约束: (user_id, area_code)

2. 安全策略
    - profiles表不启用RLS，允许所有用户访问
    - favorite_cities表不启用RLS，允许所有用户访问

3. 触发器
    - 创建handle_new_user函数，当用户确认后自动同步到profiles表
    - 第一个用户不设置特殊角色
*/

-- 创建profiles表
CREATE TABLE IF NOT EXISTS profiles (
    id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    openid text UNIQUE,
    username text UNIQUE,
    nickname text,
    avatar_url text,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

-- 创建城市收藏表
CREATE TABLE IF NOT EXISTS favorite_cities (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
    city_name text NOT NULL,
    area_code text NOT NULL,
    is_current_location boolean DEFAULT false,
    sort_order integer DEFAULT 0,
    created_at timestamptz DEFAULT now(),
    UNIQUE(user_id, area_code)
);

-- 创建索引
CREATE INDEX IF NOT EXISTS idx_favorite_cities_user_id ON favorite_cities(user_id);
CREATE INDEX IF NOT EXISTS idx_favorite_cities_sort_order ON favorite_cities(user_id, sort_order);

-- 创建触发器函数：当用户确认后自动同步到profiles表
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  -- 插入用户profile
  INSERT INTO public.profiles (id, username, openid)
  VALUES (
    NEW.id,
    COALESCE(NEW.email, NULL),
    COALESCE((NEW.raw_user_meta_data->>'openid')::text, NULL)
  );
  RETURN NEW;
END;
$$;

-- 创建触发器
DROP TRIGGER IF EXISTS on_auth_user_confirmed ON auth.users;
CREATE TRIGGER on_auth_user_confirmed
  AFTER UPDATE ON auth.users
  FOR EACH ROW
  WHEN (OLD.confirmed_at IS NULL AND NEW.confirmed_at IS NOT NULL)
  EXECUTE FUNCTION handle_new_user();

-- 创建更新时间触发器函数
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- 为profiles表添加更新时间触发器
DROP TRIGGER IF EXISTS update_profiles_updated_at ON profiles;
CREATE TRIGGER update_profiles_updated_at
    BEFORE UPDATE ON profiles
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();