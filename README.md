# Duran Duran - Discografia (Trabalho Prático 2)

Aplicação web de **Desenvolvimento Web Front-End** (PUC Minas, Sistemas de Informação) sobre a discografia da banda Duran Duran.
Front end em HTML, CSS (Bootstrap) e JavaScript, com back end em API REST usando o **JSON Server**.

**Autora:** Cibele Batista Gomes

## Funcionalidades

- **Home:** carrossel de álbuns em destaque, cards com **pesquisa** (título ou descrição), gráfico de singles por álbum e dados da autora
- **Detalhes do álbum:** informações completas, fotos do álbum e botão de favorito
- **Login e cadastro de usuário:** sessão mantida no `sessionStorage`
- **Favoritos:** coração nos cards e nos detalhes; página com os favoritos de quem está logada
- **Cadastro de álbuns (CRUD):** inserir, alterar, excluir e listar, só para usuários administradores

## Como executar

Requer o [Node.js](https://nodejs.org).

```bash
npm install
npm start
```

Acesse **http://localhost:3000** (use sempre esse endereço, e não o Live Server, porque os dados vêm do JSON Server).

## Usuários de teste

| Login | Senha | Perfil |
|---|---|---|
| admin | 123 | Administrador (vê o menu **Cadastro**) |
| user | 123 | Usuário comum |

## Estrutura

```
db/db.json          dados (álbuns e usuários)
public/             front end
  index.html, detalhes.html, login.html, favoritos.html, cadastro_itens.html
  assets/css, assets/img, assets/scripts
package.json        configuração do Node.js / JSON Server
```
