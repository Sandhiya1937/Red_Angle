-- AlterTable
ALTER TABLE "leads_detail" ALTER COLUMN "status" SET DEFAULT 'Lead';

-- CreateTable
CREATE TABLE "notifications" (
    "notification_id" SERIAL NOT NULL,
    "issue_type" VARCHAR(50) NOT NULL,
    "issue_id" INTEGER NOT NULL,
    "invoice_issue_id" INTEGER,
    "quotation_issue_id" INTEGER,
    "recipient_id" INTEGER NOT NULL,
    "title" VARCHAR(255) NOT NULL,
    "message" TEXT,
    "is_read" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
    "read_at" TIMESTAMP(3),

    CONSTRAINT "notifications_pkey" PRIMARY KEY ("notification_id")
);

-- AddForeignKey
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_recipient_id_fkey" FOREIGN KEY ("recipient_id") REFERENCES "employees_detail"("employee_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_invoice_issue_id_fkey" FOREIGN KEY ("invoice_issue_id") REFERENCES "invoice_issues"("issue_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_quotation_issue_id_fkey" FOREIGN KEY ("quotation_issue_id") REFERENCES "quotation_lead_issues"("id") ON DELETE CASCADE ON UPDATE CASCADE;
