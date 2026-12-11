CREATE DATABASE IF NOT EXISTS senchola_content_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE IF NOT EXISTS senchola_inquiry_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER IF NOT EXISTS 'senchola'@'localhost' IDENTIFIED BY 'senchola_pass';
CREATE USER IF NOT EXISTS 'senchola'@'%' IDENTIFIED BY 'senchola_pass';
GRANT ALL PRIVILEGES ON senchola_content_db.* TO 'senchola'@'localhost';
GRANT ALL PRIVILEGES ON senchola_inquiry_db.* TO 'senchola'@'localhost';
GRANT ALL PRIVILEGES ON senchola_content_db.* TO 'senchola'@'%';
GRANT ALL PRIVILEGES ON senchola_inquiry_db.* TO 'senchola'@'%';
FLUSH PRIVILEGES;