### [Voltar ao menu](../README.md)

# Sistema de Autenticação

A autenticação é feita com **JWT (JSON Web Tokens)**, configurado em `src/config/auth.ts` a partir das variáveis `JWT_SECRET` e `JWT_EXPIRES_IN`.

Os usuários do sistema são os próprios **membros** (`member`): a entidade `Member` guarda `email` e `password` (hash bcrypt), além dos dados de perfil.

---

## Login

**`POST /sessions`** - rota pública.

Requisição:

```json
{
  "email": "membro@utfpr.edu.br",
  "password": "sua_senha"
}
```

Fluxo, em `AuthenticateMemberUseCase`:

1. O e-mail é normalizado (`trim` + minúsculas).
2. O membro é buscado pelo e-mail, incluindo o campo `password` (normalmente omitido nas consultas).
3. A senha é comparada com o hash usando `bcryptjs.compare`.
4. Em caso de sucesso, um token é assinado com `subject` igual ao id do membro e o claim `password_fingerprint`.

Resposta:

```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 6,
    "name": "Nome do Membro",
    "email": "membro@utfpr.edu.br",
    "member_role": { "id": 1, "name": "Fundador" },
    "organization": { "id": 1, "name": "UTFPR", "logo": "", "address_id": 1 }
  }
}
```

> E-mail inexistente, senha incorreta e membro sem senha definida retornam a mesma resposta - `401` com código `INVALID_CREDENTIALS`. Isso é intencional: evita revelar quais e-mails estão cadastrados.

### Limite de tentativas

Depois de 10 tentativas com erro em 15 minutos, o mesmo IP passa a receber `429` com o código `TOO_MANY_LOGIN_ATTEMPTS`. Logins bem-sucedidos não contam. O limite fica em `src/modules/sessions/http/routes/routes.ts` e soma-se ao rate limit geral da API.

---

## Uso do token

Envie o token no header `Authorization` em todas as rotas protegidas:

```
Authorization: Bearer <token>
```

Payload do token:

| Claim | Conteúdo |
| --- | --- |
| `sub` | Id do membro, como string |
| `password_fingerprint` | Resumo SHA-256 do hash da senha. Quando a senha muda, o resumo deixa de bater e o token para de valer |
| `iat` / `exp` | Emissão e expiração, conforme `JWT_EXPIRES_IN` |

O papel e a organização **não** viajam no token: são lidos do banco a cada requisição.

---

## Middleware `isAuthenticated`

Localizado em `src/shared/infra/http/middlewares/isAuthenticated.ts`, executa em ordem:

1. Verifica a presença do header `Authorization` → `401 TOKEN_MISSING` se ausente.
2. Extrai o token depois do prefixo `Bearer` → `401 TOKEN_MISSING` se vazio.
3. Verifica a assinatura e a expiração com `jwt.verify` → `401 TOKEN_INVALID` se falhar.
4. Calcula o hash SHA-256 do token e consulta a tabela `token_blacklist` → `401 TOKEN_INVALID` se estiver na lista.
5. Busca o membro no banco e compara a senha gravada com o `password_fingerprint` do token → `401 TOKEN_INVALID` se o membro foi excluído ou trocou de senha.
6. Preenche `req.user = { id, role_id, organization_id }` e segue para o próximo middleware.

Como os dados vêm do banco, excluir um membro, trocar seu papel ou sua senha vale já na requisição seguinte, sem esperar o token expirar.

### Leitura pública com dados extras

O middleware `identifyUser`, no mesmo arquivo, atende rotas públicas que mostram mais dados a quem fez login. Com um token válido, ele preenche `req.user`; sem token, ou com um token inválido, a requisição segue como visitante, sem erro. Hoje é usado em `GET /members` e `GET /external-authors`, que só devolvem o campo `email` para quem está logado.

### Rotas protegidas

O padrão adotado é declarar as rotas públicas primeiro e, em seguida, aplicar `router.use(isAuthenticated)` - tudo que vier depois exige token:

```ts
// leitura pública
projectsRoutes.get("/", celebrate({ ... }), listController.handle);
projectsRoutes.get("/:id/publications", celebrate({ ... }), listPublicationsController.handle);

// a partir daqui, exige autenticação
projectsRoutes.use(isAuthenticated);

projectsRoutes.post("/", celebrate({ ... }), createController.handle);
```

Em regra: **leitura (`GET`) é pública, escrita (`POST`, `PUT`, `DELETE`) exige token.** As exceções são:

- **`/organizations`** - todo o router exige autenticação, inclusive o `GET`.
- **`/images`** - todo o router exige autenticação.
- **`/members`** - a escrita exige também o papel Fundador (veja [Autorização](#autorização)).
- **`/member-roles`, `/project-types`, `/contributor-role`, `/research-areas`** - apenas leitura pública, sem rotas de escrita.

A lista completa está em [Documentação da API](documentacao-da-api.md).

---

## Autorização

Estar logado não basta para alterar qualquer registro. O papel do membro define o alcance:

| Papel | O que pode fazer |
| --- | --- |
| `Fundador` | Criar, editar e excluir qualquer registro, de qualquer membro, e gerenciar os próprios membros. Funciona como administrador |
| `Pesquisador` e `Desenvolvedor` | Criar registros e editar ou excluir somente os que criaram. Não criam, editam nem excluem membros, nem o próprio cadastro |

Sem permissão, a resposta é `403` com o código `FORBIDDEN`.

### De quem é cada registro

| Recurso | Dono |
| --- | --- |
| `/states`, `/cities`, `/addresses`, `/organizations`, `/projects`, `/events`, `/publications`, `/external-authors` | Quem criou, gravado na coluna `created_by` |
| `/news` | O autor (`member_id`). Só o Fundador publica em nome de outro membro ou troca o autor; para os demais papéis, o `member_id` enviado é ignorado |
| `/project-media`, `/event-media`, `/news-media` | O dono do projeto, evento ou notícia da mídia |
| `/articles`, `/academic-works`, `/books`, `/book-chapters`, `/publication-contributors` | O dono da publicação |
| `/images/upload` | O dono do registro que vai receber a imagem |

- A API preenche `created_by` com o membro logado. O campo não é aceito no corpo da requisição.
- Registros **sem dono** (`created_by` nulo) só podem ser alterados pelo Fundador. É o caso dos dados do seed, dos registros anteriores à migration `AddCreatedByToRecords` e dos registros de membros excluídos.
- Participar de um projeto ou contribuir em uma publicação **não** dá permissão para alterá-los.
- Apontar para o registro de outro membro é permitido, porque não o altera. Exemplo: criar um evento ligado a um projeto de outra pessoa.

### No código

- `src/shared/auth/permissions.ts` concentra a regra. `ensureCanManage(user, ownerId)` lança o `403` e é chamada pelos casos de uso logo depois de confirmar que o registro existe.
- O middleware `ensureFounder` restringe rotas inteiras ao Fundador. Hoje protege a escrita em `/members`.
- O papel Fundador é reconhecido pelo id `1` da tabela `memberrole`, gravado pelo seed.

---

## Logout e blacklist de tokens

**`DELETE /sessions`** - exige autenticação.

Um JWT não pode ser "apagado" no servidor: enquanto não expirar, continua válido. Para permitir a invalidação imediata, o projeto mantém a tabela `token_blacklist`.

Fluxo, em `LogoutUseCase`:

1. O token é decodificado (sem re-verificar a assinatura, já validada pelo middleware) para obter o `exp`.
2. O hash SHA-256 do token é gravado com a data de expiração. Se o `exp` estiver ausente, assume-se 24 horas.
3. Os registros já expirados são removidos da tabela - a limpeza acontece a cada logout, sem necessidade de rotina agendada.

Estrutura da tabela (`TokenBlacklist`):

| Coluna | Tipo | Descrição |
| --- | --- | --- |
| `id` | int, PK | Identificador |
| `token_hash` | varchar(64), único | SHA-256 do token - o token em si nunca é armazenado |
| `expires_at` | datetime | Momento em que o token expiraria naturalmente |
| `created_at` | datetime | Momento do logout |

> Armazenar o hash em vez do token evita que um vazamento do banco entregue tokens ainda válidos.

---

## Senhas

- Armazenadas apenas como hash **bcrypt** (`bcryptjs`), nunca em texto plano.
- A comparação usa `compare`, resistente a ataques de temporização.
- O campo `password` não é retornado nas consultas comuns de membro; a autenticação usa um método específico (`findByEmailWithPassword`).
- A validação exige senha entre 8 e 100 caracteres, no cadastro e no login.
- Ao editar um membro, omitir `password` (ou enviá-lo nulo ou vazio) mantém a senha atual.
- Trocar a senha de um membro encerra todas as sessões abertas dele.

Para gerar um hash manualmente (ex.: redefinir a senha de um membro direto no banco):

```bash
node -e "console.log(require('bcryptjs').hashSync('nova_senha', 10))"
```

---

## Códigos de erro de autenticação

| Código | Status | Situação |
| --- | --- | --- |
| `TOKEN_MISSING` | 401 | Header `Authorization` ausente ou sem token após o `Bearer` |
| `TOKEN_INVALID` | 401 | Assinatura inválida, token expirado, presente na blacklist, de membro excluído ou anterior à última troca de senha |
| `INVALID_CREDENTIALS` | 401 | E-mail não encontrado, senha incorreta ou membro sem senha |
| `FORBIDDEN` | 403 | O membro está logado, mas não pode alterar aquele registro |
| `TOO_MANY_LOGIN_ATTEMPTS` | 429 | Muitas tentativas de login com erro a partir do mesmo IP |

---

## Limitações conhecidas

- **Não há refresh token.** Quando o token expira (`JWT_EXPIRES_IN`, padrão `1d`), é necessário fazer login novamente.
- **O membro não edita o próprio cadastro.** Dados de perfil e senha são alterados por um Fundador.
- **Não há fluxo de recuperação de senha.** A redefinição é feita por um Fundador, em `PUT /members/:id`, ou manualmente no banco.
- **As tentativas de login são contadas na memória do processo.** Reiniciar a API zera a contagem.

---

# [Voltar ao menu](../README.md)
