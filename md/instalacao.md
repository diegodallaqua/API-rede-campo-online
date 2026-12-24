### [Voltar ao menu](../README.md)

# Pré-requisitos

Antes de executar o projeto, certifique-se de ter instalado:

- **Node.js** (versão 18.x ou superior)
- **npm** (versão 9.x ou superior)
- **MariaDB** (10.6+) ou **MySQL** (8.0+)
- **Git** para controle de versão
- Uma conta **Cloudflare R2** (necessária apenas para o módulo de upload de imagens)

> O TypeScript é instalado como dependência do projeto, não é necessário instalá-lo globalmente.

---

# Instalação

1. **Clone o repositório:**

   ```bash
   git clone https://github.com/diegodallaqua/API-rede-campo-online.git
   ```

   ```bash
   cd API-rede-campo-online
   ```

2. **Instale as dependências:**

   ```bash
   npm install
   ```

3. **Configure o ambiente:**

   ```bash
   cp .env.example .env
   ```

   Edite o arquivo `.env` conforme o ambiente local. Os detalhes de cada variável estão em [Configuração](configuracao.md).

   Valores sugeridos para desenvolvimento:

   | Variável | Valor de desenvolvimento |
   | --- | --- |
   | `NODE_ENV` | `development` |
   | `PORT` | `3333` |
   | `DB_HOST` | `localhost` |
   | `DB_PORT` | `3306`, a porta padrão do MariaDB/MySQL |
   | `DB_USER` | `root` |
   | `DB_NAME` | `db_rede_campo_online` |
   | `DB_PASS` | senha do seu MariaDB local |
   | `JWT_SECRET` | texto aleatório com pelo menos 32 caracteres |
   | `TRUST_PROXY` | `0` |

   > As variáveis de banco e o `JWT_SECRET` são obrigatórios: sem eles, a API não sobe.

4. **Crie o banco de dados vazio:**

   ```sql
   CREATE DATABASE db_rede_campo_online;
   ```

   O nome do banco deve ser o mesmo definido em `DB_NAME`. As tabelas **não** devem ser criadas manualmente - elas são geradas pelas migrations.

5. **Execute as migrations:**

   ```bash
   npm run migration:run
   ```

   As migrations criam todo o schema e inserem os dados iniciais: estados, cidades, áreas de pesquisa, tipos de projeto, papéis de membro, uma organização, um endereço e um membro administrador, ainda **sem senha**.

6. **Defina a senha do administrador**, conforme [Credenciais iniciais](#credenciais-iniciais).

7. **Rode o servidor:**

   ```bash
   npm run dev
   ```

8. **Verifique se subiu:**

   ```bash
   curl http://192.168.0.131:3333/health
   ```

   A resposta esperada é `{"ok":true}`.

---

## Credenciais iniciais

O membro administrador é criado pela migration `20260615000000-SeedInitialData.ts` com o papel `Fundador` e **sem senha**, e por isso não consegue fazer login até que você defina uma. O e-mail cadastrado é `amatte@utfpr.edu.br`.

Gere o hash da senha escolhida (de 8 a 100 caracteres):

```bash
node -e "console.log(require('bcryptjs').hashSync('SUA_SENHA', 10))"
```

E grave-o no banco:

```sql
UPDATE member SET password = '<hash_gerado>' WHERE id = 6;
```

> Versões antigas do seed traziam uma senha padrão, que se tornou pública com o histórico do repositório. A migration `20261223010000-DisableSeededAdminPassword.ts` apaga essa senha dos bancos que ainda a usam: nesse caso, repita os passos acima. Quem já tinha trocado a senha não é afetado.

Autentique-se em `POST /sessions` para obter o token JWT. Veja [Sistema de Autenticação](sistema-de-autenticacao.md).

---

## Requisições de teste

Para testar a API localmente, você pode criar um arquivo `.http` e executá-lo pela extensão **REST Client** do VS Code. Arquivos `*.http` ficam fora do controle de versão (`.gitignore`), porque costumam guardar senhas e tokens.

Para os detalhes de cada variável de ambiente, veja [Configuração](configuracao.md).

---

# [Voltar ao menu](../README.md)
