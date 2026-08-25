-- CreateTable
CREATE TABLE "SsoJti" (
    "jti" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SsoJti_pkey" PRIMARY KEY ("jti")
);
