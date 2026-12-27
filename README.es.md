# criptonautas-anonist-dev-github

[ENGLISH](README.md) | **ESPAÑOL**

Mantenido por Criptonautas. Sin afiliación ni respaldo de Discourse (Civilized Discourse Construction Kit, Inc.) ni de Anthropic.

anonist_dev es el agente de desarrollo de comunidad.criptonautas.co. Le pedís un cambio en un topic o mensaje privado de Discourse; abre un issue en el repo de `criptonautas` que corresponde; Claude Code lo trabaja en GitHub Actions con la GitHub App `anonist-dev`; el pull request vuelve publicado en el mismo topic.

```
Topic de Discourse → agente anonist_dev → herramienta create_dev_task → issue en GitHub (@anonist_dev)
  → workflow reutilizable (claude-code-action) → rama anonist-dev/… → pull request → respuesta en el topic
```

## Contenido

| Ruta | Qué es |
| --- | --- |
| `.github/workflows/anonist-dev.yml` | Workflow reutilizable: corre Claude Code, abre el PR, responde en Discourse |
| `examples/anonist-dev.yml` | Workflow para copiar en cada repo |
| `discourse/create-dev-task.js` | Herramienta personalizada de Discourse AI que abre el issue |
| `discourse/comment-dev-task.js` | Herramienta personalizada de Discourse AI que manda respuestas y aprobaciones al issue |
| `discourse/agent-prompt.md` | Prompt de sistema del agente anonist_dev |

## Configuración

### 1. GitHub App

1. Configuración de la organización → Developer settings → GitHub Apps → New GitHub App, con el nombre `anonist-dev`. Webhook: desactivado.
2. Permisos de repositorio: Contents, Issues y Pull requests, lectura y escritura.
3. Creá una clave privada en **Credentials → Key pairs → New key** de la app, e instalá la app en los repos donde anonist_dev puede trabajar.

### 2. Secrets de la organización

| Secret | Valor |
| --- | --- |
| `CLAUDE_CODE_OAUTH_TOKEN` | Token del plan de Claude, de `claude setup-token`. Las ejecuciones usan los límites del plan; el crédito de API incluido en un plan no cubre esta Action |
| `ANONIST_DEV_APP_ID` | App ID de `anonist-dev` |
| `ANONIST_DEV_APP_PRIVATE_KEY` | Contenido de la clave `.pem` |
| `DISCOURSE_API_KEY` | Opcional hasta configurar Discourse. API key de Discourse, usuario único `anonist_dev` (el usuario bot del agente), alcance granular Topics → write |

### 3. Cada repo

Copiá `examples/anonist-dev.yml` a `.github/workflows/anonist-dev.yml`. Los skills del propio repo en `.claude/skills/` se cargan solos. Plugins por defecto: `comunidad` y `marca` de `nautas-skills`, `i-have-adhd` (siempre activo) y `frontend-design` del marketplace oficial; se cambian desde el workflow del repo con `plugin_marketplaces` y `plugins` (ejemplo en el README en inglés). Los repos con `about.json` o `plugin.rb` reciben además los skills oficiales de Discourse (HTML/CSS, frontend, site settings, themes, bloques), fijados a un commit en el workflow.

### 4. Discourse

1. **Secret:** Admin → AI → Secrets, un PAT fine-grained de GitHub con Issues de lectura y escritura en los repos de `criptonautas`.
2. **Herramienta:** Admin → Plugins → Discourse AI → Tools → nueva herramienta `create_dev_task`, con los parámetros de texto `repo`, `title` y `request` (todos obligatorios), el script de `discourse/create-dev-task.js` y un contrato de secret con alias `github_token` vinculado al secret de arriba. Creá `comment_dev_task` igual, con los parámetros `repo` (texto), `issue_number` (número) y `message` (texto), todos obligatorios, y el script de `discourse/comment-dev-task.js`.
3. **Agente:** nuevo agente `anonist_dev` con el prompt de `discourse/agent-prompt.md`, las herramientas `create_dev_task` y `comment_dev_task` y acceso limitado al grupo de desarrollo. Discourse le pone a su usuario bot `anonist_dev_bot`; renombralo a `anonist_dev`.
4. **Plugin GitHub (incluido en el core):** activá `github pr status enabled`, cargá `github_onebox_access_tokens` (ajuste del core) y agregá un webhook de organización para Pull requests y Pull request reviews, así el onebox del PR muestra su estado en vivo. Activá `github linkback enabled` con `criptonautas/*` para que el PR enlace de vuelta al topic.

## Seguridad

- Solo quien tiene permiso de escritura puede disparar el workflow; lo verifica claude-code-action.
- La herramienta de Discourse solo acepta un nombre de repo dentro de `criptonautas` y el prompt exige confirmación.
- El workflow lee el id del topic del issue solo como `<!-- discourse-topic-id: N -->` con un id numérico.

## Licencia

Código: [MIT](LICENSE). Documentación: [CC BY-NC-SA 4.0](CC-BY-NC-SA-4.0.txt).
