# Testes exploratórios com um agente no navegador

Opcional, manual e só na máquina de quem testa. O `browser-harness` **não entra** no `package.json`, no `npm run check` nem no GitHub Actions. Este arquivo também não vai para o site: `pages.yml` publica uma lista fixa de pastas, e `docs/` não está nela.

## Por que os testes do projeto usam o Playwright

| | Playwright (`npm test`) | `browser-harness` |
| --- | --- | --- |
| Navegador | Baixado para o teste, vazio, um contexto novo por cenário | Por padrão, o Chrome que a pessoa já usa |
| Contas e cookies | Nenhum | Os da pessoa, se for o perfil dela |
| Quem decide os passos | O código do teste, sempre os mesmos | Um modelo de linguagem, a cada vez de um jeito |
| Resultado | Passa ou falha, igual aqui e na publicação | Uma observação, que alguém precisa conferir |
| Rede externa | Bloqueada: um pedido a outro site reprova o teste | Livre |

O agente serve para descobrir o que ninguém pensou em testar. O que ele achar vira um cenário em `tests/`, e é o cenário que protege o site.

## Riscos

Conferidos na documentação e no código-fonte do [browser-harness](https://github.com/browser-use/browser-harness) em 30/12/2026.

- **Acesso às contas abertas.** Ele controla o Chrome pelo protocolo de depuração (CDP). No perfil do dia a dia, isso inclui Google, Gmail e GitHub já logados: quem controla a aba lê e age como a pessoa.
- **Porta aberta na máquina.** Enquanto a depuração está ligada, outro programa local pode usar a mesma porta. Por isso o Chrome [ignora `--remote-debugging-port` no perfil padrão](https://developer.chrome.com/blog/remote-debugging-port) desde a versão 136.
- **Edição do `Local State`.** Se o Chrome estiver fechado, ele pode gravar `devtools.remote_debugging.user-enabled` nesse arquivo do perfil antes de abri-lo, o que deixa a depuração ligada. Só faz isso quando a opção nunca foi definida. `BH_PRESET_INSPECT_TOGGLE=0` desliga; a variável está no código (`admin.py`), e não na documentação.
- **Gravações locais.** Se ligadas, guardam capturas de tela e ações, que podem conter dados pessoais. Uma instalação nova não grava, mas a preferência fica salva: convém conferir.
- **Outros rastros.** Registros, capturas e arquivos temporários ficam em `~/.config/browser-harness`, e há telemetria anônima, ligada por padrão.
- **Texto da página vira instrução.** Em sites de terceiros, um texto pode tentar comandar o agente. Aqui ele só deve abrir o endereço local.

## Receita segura

Um Chrome à parte, com perfil vazio e temporário, sem conta Google, e só o site local. Em PowerShell, na raiz do projeto.

**1. Servir o site,** em outro terminal:

```powershell
python -m http.server 8000 --bind 127.0.0.1
```

**2. Abrir um Chrome descartável.** O perfil normal pode continuar aberto: este é outro.

```powershell
$perfil = Join-Path $env:TEMP "davios-exploratorio"
& "$env:ProgramFiles\Google\Chrome\Application\chrome.exe" `
  --user-data-dir="$perfil" --remote-debugging-port=9333 `
  --no-first-run --no-default-browser-check --disable-sync http://127.0.0.1:8000/
```

Não entre em nenhuma conta nessa janela.

**3. Configurar o agente** no terminal em que ele vai rodar. As variáveis valem só para esse terminal.

```powershell
$env:BH_HOME = Join-Path $env:TEMP "davios-bh"       # registros fora da pasta pessoal
$env:BH_PRESET_INSPECT_TOGGLE = "0"                  # não editar o Local State
$env:BH_RECORD = "0"                                 # não gravar
$env:BU_NAME = "davios-exploratorio"                 # não reaproveitar outra conexão
$env:BU_CDP_URL = "http://127.0.0.1:9333"            # só o Chrome do passo 2
browser-harness recordings disable
browser-harness telemetry disable
```

**4. Conferir antes de começar.** O endereço precisa ser o local. Se aparecer qualquer outra página, pare: é o navegador errado.

```powershell
"print(page_info())" | browser-harness
```

**5. Apagar tudo no fim.** Feche o Chrome descartável e:

```powershell
Remove-Item -Recurse -Force (Join-Path $env:TEMP "davios-exploratorio"), (Join-Path $env:TEMP "davios-bh")
```

### Nunca

- Usar `chrome://inspect/#remote-debugging` no Chrome do dia a dia para este projeto.
- Apontar `--user-data-dir` para o perfil pessoal ou para uma cópia dele.
- Colocar a ferramenta no `package.json`, em `tests/` ou no GitHub Actions.

## Roteiros que valem a pena

- "Você tem dez segundos. O que esta pessoa faz, e como falar com ela?"
- "Encontre o projeto com inteligência artificial e diga o que o Davi fez nele."
- "Leia tudo sem abrir janelas, em inglês, e baixe o currículo."
- "Tente quebrar a área de trabalho."

Registre o que o agente fez, o que esperava e o que viu. Sem um passo a passo que se repita, ainda não é um defeito.

## Limite deste documento

A receita foi montada a partir da documentação e do código-fonte. **Não foi executada neste projeto:** o `browser-harness` não está instalado, e instalá-lo é decisão do Davi.
