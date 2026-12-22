# Estúdio 3D restaurado · 01.8

Na pasta `_ops/ny-lab/factory3d`, use o histórico Git completo e a prancha original do piloto em `original.webp`. Prepare os insumos privados conforme `hq/README.md`. Não publique os HTML com a arte incorporada.

```sh
npm ci
(cd hq && node build.mjs)
node restore/build.mjs original.webp
node restore/test.cjs
```

O teste exige o Chromium do Playwright ou o executável indicado por `CHROME`. Sem histórico, indique por `CLASSIC_DIR` a pasta factory3d exportada de `aa6856a4e7fc4223e6ca09d2943b5f51835f1339`. A compilação verifica a prancha e a reprodução exata do HTML original.

Em `dist`, a edição Original reproduz a 01.0. A 01.8 abre esse estúdio e carrega o Elenco HQ sob demanda. Voltar ao 3D preserva a cena atual. Abrir no 3D original substitui o estudo em tela. Salve antes de trocar. O estúdio mantém um único estudo local por navegador e origem.

O botão do Dr. Axio recupera a prancha calibrada do piloto. Para outros personagens, o botão usa frente, costas e perfil direito revisados. O resultado é uma superfície estática estimada. Para testar movimentos, abra o ensaio articulado da 01.7, que usa outra malha.
