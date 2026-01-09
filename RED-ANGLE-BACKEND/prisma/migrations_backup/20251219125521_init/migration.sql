-- AlterTable
ALTER TABLE "employees_detail" ADD COLUMN     "gender" VARCHAR(20) DEFAULT 'Male';

-- AlterTable
ALTER TABLE "leads_detail" ALTER COLUMN "status" SET DEFAULT 'pending';
