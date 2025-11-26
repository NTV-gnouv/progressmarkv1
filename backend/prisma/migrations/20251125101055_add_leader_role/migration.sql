-- AlterTable
ALTER TABLE `invitations` MODIFY `role` ENUM('manager', 'leader', 'member', 'reviewer') NOT NULL;

-- AlterTable
ALTER TABLE `team_members` MODIFY `role` ENUM('manager', 'leader', 'member', 'reviewer') NOT NULL;
