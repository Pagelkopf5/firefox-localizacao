# Localização Local

Extensão pessoal para Firefox. Simula latitude e longitude na Geolocation API dos sites compatíveis.

## Instalação permanente sem assinatura

1. Use o Firefox Developer Edition.
2. Em `about:config`, altere `xpinstall.signatures.required` para `false`.
3. Em `about:addons`, abra o menu da engrenagem e escolha **Instalar extensão de um arquivo…**.
4. Selecione o arquivo `firefox-localizacao.xpi`.

A preferência de assinatura vale para todo o perfil do Firefox. Para testar sem alterá-la, carregue `extension/manifest.json` em `about:debugging#/runtime/this-firefox`. Essa instalação dura até o Firefox reiniciar.

## Uso

A simulação começa ligada nos sites compatíveis, inclusive na primeira visita. Para mudar a localização ou desligar a simulação em um site, abra a extensão, ajuste os campos e clique em **Salvar e recarregar**. As preferências que você já salvou continuam valendo por origem (protocolo, domínio e porta).

Balneário Camboriú vem selecionada por padrão. Também é possível escolher São Paulo, Curitiba, Florianópolis ou editar as coordenadas. Cada cidade usa um ponto de referência aproximado.

A extensão atua na API JavaScript de geolocalização da página e de iframes compatíveis em contexto seguro. A localização estimada por IP e as páginas restritas pelo Firefox seguem o comportamento normal do navegador.

## Verificar a localização retornada

Em um site HTTPS, depois de recarregar a aba, execute no console:

```js
navigator.geolocation.getCurrentPosition(
  ({ coords }) => console.log(coords.latitude, coords.longitude),
  console.error
)
```

O padrão é `-26.9906 -48.6348`. Se o console mostra essas coordenadas e o site mostra outra cidade, o site pode estar usando a localização aproximada pelo IP ou uma localização já salva.

## Empacotamento

Crie um ZIP com os arquivos de dentro de `extension/` na raiz do pacote e use a extensão `.xpi`. Em um terminal com Python:

```bash
cd extension
python -m zipfile -c ../firefox-localizacao.xpi manifest.json settings.js page-settings.js geolocation.js popup.html popup.css popup.js
```
