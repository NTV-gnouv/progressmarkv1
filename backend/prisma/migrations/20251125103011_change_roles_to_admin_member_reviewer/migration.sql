/*
  Warnings:

  - The values [manager,leader] on the enum `invitations_role` will be removed. If these variants are still used in the database, this will fail.
  - The values [manager,leader] on the enum `invitations_role` will be removed. If these variants are still used in the database, this will fail.

*/
-- AlterTable
ALTER TABLE `invitations` MODIFY `role` ENUM('admin', 'member', 'reviewer') NOT NULL;

-- AlterTable
ALTER TABLE `team_members` MODIFY `role` ENUM('admin', 'member', 'reviewer') NOT NULL;
