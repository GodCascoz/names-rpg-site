# N.A.M.E.S. · Ateliê de reconstrução 01.9

Na pasta factory3d, siga a preparação de dependências e insumos privados em restore/README.md. Execute a montagem com o histórico original do Git ou defina CLASSIC_DIR conforme a edição 01.8.

```sh
ATELIER=1 node restore/build.mjs original.webp
node atelier/test.cjs
node atelier/reject.cjs
```

A suíte usa Chromium via Playwright ou CHROME. A prova de conceito é o HTML local dist/Fabrica-NAMES-3D-v1.9.html. Não distribua a arte embutida no repositório.

## Como avaliar um personagem

1. Abra Elenco HQ, escolha Refrato e clique em Abrir no ateliê. Use Volume livre para comparar com a estimativa original. Desfazer recupera o ajuste anterior. Os botões trocam a geometria e reiniciam o pincel.
2. Para um estudo novo, importe frente, costas e perfil voltado para a direita. Use imagens separadas na mesma pose, de corpo inteiro, com os braços afastados. Confirme a ordem nas miniaturas e clique em Articular. Clique na miniatura para substituir uma vista. A troca abre um estudo novo. Para corpos complexos, prefira o perfil calibrado do elenco quando disponível.
3. Medir silhuetas compara o contorno neutro das peças visíveis às imagens. A pontuação representa a interseção das áreas dividida pela união depois de ajustar altura e centralização. Azul indica região ausente e laranja indica excesso. Os mapas usam 240 × 240 px. Diferenças de pose, oclusão e transparência afetam o resultado. Essa medida não avalia expressão, textura, anatomia interna ou qualidade artística.
4. Argila facilita a inspeção da forma. Em Esculpir, clique em uma peça para deslocar os vértices na direção da câmera, com queda suave até a borda do raio. Shift inverte o sentido. Gire pelos oito rumos e use Desfazer. São até 120 toques por estudo e 20 passos de histórico. O pincel preserva os pesos do esqueleto, sem reposicionar ossos ou prevenir todas as interseções.
5. Saia da escultura para testar Respirar, Acenar, Andar e Correr nos modelos articulados. O Dr. Axio original mantém seu próprio ciclo. Salvar local substitui o único rascunho neste navegador. O GLB inclui as peças visíveis e os ciclos disponíveis.

Sem processamento externo. O encaixe é geométrico e depende de silhuetas legíveis. A segmentação assistida do elenco usa parâmetros específicos. O encaixe genérico de humanoides não reconhece automaticamente acessórios ou apêndices. Abaixo de 75% a interface sugere revisão, sem certificação automática.
