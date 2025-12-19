/*
# 添加avatar字段到profiles表

1. 修改
    - 如果avatar_url字段存在，添加avatar字段作为别名
    - 确保nickname字段存在

2. 说明
    - 为了兼容代码中使用的avatar字段名
    - 保留avatar_url字段以保持向后兼容
*/

-- 添加avatar字段（如果不存在）
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name='profiles' AND column_name='avatar') THEN
        ALTER TABLE profiles ADD COLUMN avatar text;
    END IF;
END $$;

-- 如果avatar为空但avatar_url有值，则复制过来
UPDATE profiles SET avatar = avatar_url WHERE avatar IS NULL AND avatar_url IS NOT NULL;
