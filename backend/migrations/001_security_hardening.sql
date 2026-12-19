-- Migración manual para bases de datos existentes.
-- Haz un respaldo antes de ejecutarla. No se ejecuta automáticamente.
-- Si ya existen correos duplicados, resuélvelos antes de crear el índice único.

ALTER TABLE `DynamicQRCodes`
  MODIFY COLUMN `qrImage` TEXT NOT NULL;

ALTER TABLE `Users`
  MODIFY COLUMN `email` VARCHAR(254) NOT NULL;

ALTER TABLE `Users`
  ADD UNIQUE INDEX `users_email_unique` (`email`);
