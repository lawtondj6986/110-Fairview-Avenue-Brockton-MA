-- AlterTable
ALTER TABLE "Product" ADD COLUMN     "premium" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "videoUrl" TEXT;

-- CreateIndex
CREATE INDEX "Product_premium_idx" ON "Product"("premium");
