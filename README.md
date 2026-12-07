# Localização Local

Extensão pessoal para Firefox. Simula latitude e longitude na Geolocation API do site configurado.

## Instalação permanente sem assinatura

1. Use o Firefox Developer Edition.
2. Em `about:config`, altere `xpinstall.signatures.required` para `false`.
3. Em `about:addons`, abra o menu da engrenagem e escolha **Instalar extensão de um arquivo…**.
4. Selecione o arquivo `firefox-localizacao.xpi`.

A preferência de assinatura vale para todo o perfil do Firefox. Para testar sem alterá-la, carregue `extension/manifest.json` em `about:debugging#/runtime/this-firefox`. Essa instalação dura até o Firefox reiniciar.

## Uso

Abra o site, clique no botão da extensão, marque **Simular neste site** e salve. O botão recarrega a página. Desmarque e salve para voltar à localização normal. As preferências ficam armazenadas por origem (protocolo, domínio e porta).

Balneário Camboriú vem selecionada por padrão. Também é possível escolher São Paulo, Curitiba, Florianópolis ou editar as coordenadas. Cada cidade usa um ponto de referência aproximado. A simulação começa desligada em cada site novo.

A extensão atua na API JavaScript de geolocalização da página principal em contexto seguro. A localização estimada por IP e as páginas restritas pelo Firefox seguem o comportamento normal do navegador.

## Empacotamento

Crie um ZIP com os arquivos de dentro de `extension/` na raiz do pacote e use a extensão `.xpi`. Em um terminal com Python:

```bash
cd extension
python -m zipfile -c ../firefox-localizacao.xpi manifest.json settings.js geolocation.js popup.html popup.css popup.js
```
