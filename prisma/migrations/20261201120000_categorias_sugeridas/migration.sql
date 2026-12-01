-- Categorias de produtos sugeridos pela loja aos creators.
CREATE TABLE "CategoriaSugerida" (
    "id" TEXT NOT NULL,
    "lojaId" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "descricao" TEXT,
    "produtoIds" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CategoriaSugerida_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "CategoriaSugerida_lojaId_idx" ON "CategoriaSugerida"("lojaId");

ALTER TABLE "CategoriaSugerida" ADD CONSTRAINT "CategoriaSugerida_lojaId_fkey" FOREIGN KEY ("lojaId") REFERENCES "Loja"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
