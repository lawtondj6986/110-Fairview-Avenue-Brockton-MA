-- AlterEnum
ALTER TYPE "ProductStatus" ADD VALUE 'SOLD';

-- AlterTable
ALTER TABLE "Product" ADD COLUMN     "soldAt" TIMESTAMP(3);
