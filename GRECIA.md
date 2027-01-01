# Civilização grega: como continuar (01/01/2027)

Período clássico e histórico primeiro; fantasia só depois.

## Ler nesta ordem
1. Na `main`: `.claude/skills/aoe2-isometric-art-director/SKILL.md`, `docs/arte/PADRAO.md`, `docs/arte/CONSTRUCOES.md`, `docs/arte/egito-vistoria.md` (regras gerais de muro, toldo e sobreposição).
2. Na branch `arte/grecia` (`git fetch origin arte/grecia`): **`docs/arte/grecia-vistoria.md`** (84 regras e o Método; é o documento mais importante) e `docs/arte/originais/grecia/` (imagens e código aprovados). Referência principal: `base-aprovada.png` + `base3.js`.
3. Na `main`: `js/render/greece-*.js` (o que está no Debug Grécia) e `js/render/build-kit.js`.

## Já tem (no Debug civilizações, fora das partidas)
Pritaneu (Base), Casa, Armazém, Lavoura, Moinho d'água, Templo (III–V), Mina, Carpintaria, Mercado, Posto de fronteira, Quartel, Campo de arqueiros, Estábulo, Oficina de cerco, Torre, Torre de sinais, Forja, Santuário.
Unidades: só Cidadão, Cidadã e Hoplita.

## Falta
Sem desenho grego (era em que aparece): Paliçada (I); Portão, Portão largo, Taverna, Doca, Aprisco (II); Muralha, Portão de pedra, Portão largo de pedra, Cantaria, Biblioteca, Cercado (III); Balista, Poço de ouro, Pedreira profunda, Cidadela, Casa das Feras (IV); três Monumentos (V).
Sem obra, dano e ruína: Base, Armazém, Lavoura, Moinho, Mina, Carpintaria, Mercado, Posto, Quartel, Campo.
Também falta: quase todas as unidades e os barcos. Variações de modelo só depois de todas as construções.
Tamanho e era valem os de `js/config.js`.

## Método (obrigatório)
1. Volumes primeiro, em todas as eras da construção, sem detalhe. Mandar ao Gabriel e esperar.
2. Formato aprovado: detalhar, já com obra, dano e ruína.
3. Cada rodada muda só o que ele pediu. Dizer tudo o que mudou.
4. Conferir cada junção ampliada 5x ou mais. Mandar também no tamanho do jogo, ao lado de um cidadão.
5. Nome novo em grego: propor, conferir em fonte e pedir ok.
6. Nunca mandar código de desenho como pronto sem ter visto a imagem.

## Onde o Grok escreve
Branch `grok/grecia-<construção>`, saindo da `main`. Só em `docs/arte/originais/grecia/grok/` (código `.js`, script de imagem e PNG). Nada em `js/`, `referencias.json` ou `aguardando.json`. Quem liga no jogo e publica é o Claude, depois do ok do Gabriel.
Para gerar imagem, copie o jeito de `originais/grecia/render.mjs` e `leva7.mjs` (Playwright). Eles têm caminhos fixos (`/home/user/...`): ajuste para o seu ambiente.
