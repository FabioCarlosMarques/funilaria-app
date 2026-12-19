# Erros Resolvidos

## 1. Warning: Multiple Lockfiles

### Problema
O Next.js detectou mais de um arquivo `package-lock.json`.

### Solução
Foi removido o arquivo:

C:\Users\Fabio\package-lock.json

Resultado: o aviso desapareceu.

---

## 2. Import do Sidebar

### Problema
O import do componente Sidebar estava incorreto.

### Solução
Corrigido o caminho do import.

Resultado: componente carregado corretamente.

---

## 3. InputField declarado mas não utilizado

### Problema
O VS Code mostrava o aviso:

InputField is declared but its value is never read.

### Solução
O componente passou a ser utilizado na tela.

Resultado: aviso resolvido.

---

## 4. Erro do Next.js (React Client Manifest)

### Problema
O projeto apresentou erros como:

- Could not find module global-error.js
- Cannot find module @swc/helpers

### Solução

1. Parar o servidor (`Ctrl + C`);
2. Apagar a pasta `.next`;
3. Apagar a pasta `node_modules`;
4. Apagar o `package-lock.json` do projeto;
5. Executar `npm install`;
6. Executar `npm run dev`.

Resultado: projeto voltou a funcionar normalmente.

---

## 5. Erro: Event handlers cannot be passed to Client Component props

### Problema

Ao adicionar um botão com `onClick`, o Next.js exibiu o erro:

```
Event handlers cannot be passed to Client Component props.
```

### Causa

No Next.js 16, os arquivos `page.tsx` da pasta `app` são, por padrão, **Server Components**.

Server Components não podem utilizar eventos do React, como:

- onClick
- onChange
- onSubmit

### Solução

Adicionar no início do arquivo `page.tsx`:

```tsx
"use client";
```

Depois:

1. Salvar o arquivo;
2. Parar o servidor (`Ctrl + C`);
3. Executar novamente:

```bash
npm run dev
```

### Resultado

O botão passou a responder ao clique e exibiu corretamente a mensagem:

```
✅ Veículo cadastrado com sucesso!
```
Podemos registrar:

6. Aviso: value prop without an onChange handler

Causa: alguns campos recebiam value sem receber onChange.

Solução: modificar o InputField para enviar value e onChange somente quando os dois estiverem disponíveis.

Resultado: os 13 avisos desapareceram e os campos voltaram a funcionar normalmente.

25 — Hydration Mismatch (lang="en" × lang="pt").

*ERRO: DATA:13/12/26*
O que aconteceu durante todo o processo

Você tinha:

Uma alteração feita na escola e enviada ao GitHub.
Duas alterações feitas no computador de casa.
O Git percebeu que os dois computadores tinham versões diferentes.
O git push foi bloqueado para evitar sobrescrever alterações.
Fizemos git fetch.
Identificamos que os históricos tinham se separado.
Fizemos git rebase origin/main.
Resolvemos o conflito em page.tsx.
O rebase foi concluído.
Finalmente fizemos:
git push origin main

# 🔧 ERRO RESOLVIDO — LOGIN DO FUNILARIA APP COM SUPABASE

**Data:** 19/12/2026  
**Projeto:** Funilaria App  
**Tecnologias:** Next.js 16, React, TypeScript e Supabase SSR  
**Status:** 🟢 RESOLVIDO

---

## 🔴 1. PROBLEMA IDENTIFICADO

Ao acessar o sistema pelo navegador e informar o e-mail e a senha cadastrados no Supabase, o botão de login ficava preso na mensagem:

**"Entrando..."**

O sistema não abria o Dashboard, mesmo utilizando os dados corretos.

## 🟠 2. CAUSA DO PROBLEMA

O projeto estava utilizando dois métodos diferentes para controlar a sessão do usuário:

- O login antigo utilizava `@supabase/supabase-js`, armazenando a sessão no navegador.
- O Proxy do Next.js estava configurado para verificar a autenticação por meio de cookies, utilizando `@supabase/ssr`.

Como os dois métodos não estavam compartilhando a sessão corretamente, o Proxy não reconhecia o usuário autenticado.

**Resultado:** o usuário tentava entrar, mas não conseguia acessar o Dashboard.

## 🟡 3. SOLUÇÃO APLICADA

Foi necessário padronizar as telas de autenticação para utilizar o cliente do Supabase SSR.

### ETAPA 1 — Atualização da tela de Login

**Arquivo:**

`app/login/page.tsx`

A importação antiga:

```tsx
import { supabase } from "../lib/supabase";
```

Foi substituída por:

```tsx
import { createClient } from "../lib/supabase/client";

const supabase = createClient();
```

Também foi mantida a autenticação com:

```tsx
await supabase.auth.signInWithPassword({
  email: email.trim(),
  password: senha,
});
```

Após a autenticação, o sistema direciona o usuário para o Dashboard:

```tsx
router.replace("/");
router.refresh();
```

### ETAPA 2 — Atualização da tela de redefinição de senha

**Arquivo:**

`app/redefinir-senha/page.tsx`

A importação antiga:

```tsx
import { supabase } from "../lib/supabase";
```

Foi substituída pelo mesmo cliente SSR:

```tsx
import { createClient } from "../lib/supabase/client";

const supabase = createClient();
```

Foram preservadas as funcionalidades de:

- Verificação do link de recuperação.
- Conferência da nova senha.
- Atualização da senha no Supabase.
- Encerramento da sessão.
- Redirecionamento para a tela de login.

### ETAPA 3 — Verificação do código

Após atualizar os dois arquivos, foi executado o comando:

```cmd
npx tsc --noEmit
```

🟢 **Resultado:** nenhuma mensagem de erro foi apresentada.

Isso confirmou que a verificação do TypeScript foi concluída sem erros.

## 🟢 4. TESTE FINAL

Foi iniciado o projeto com:

```cmd
npm run dev
```

Em seguida, foi acessado o endereço:

`http://localhost:3000`

O teste foi realizado com o e-mail e a senha cadastrados no Supabase.

**Resultado:**

🟢 Login realizado com sucesso.

🟢 Sessão reconhecida pelo Proxy.

🟢 Redirecionamento para o Dashboard funcionando.

## 🔵 5. ARQUIVOS ENVOLVIDOS

| Arquivo | Função |
|---|---|
| `app/login/page.tsx` | Autenticação do usuário |
| `app/redefinir-senha/page.tsx` | Recuperação e atualização de senha |
| `app/lib/supabase/client.ts` | Cliente Supabase para o navegador |
| `app/lib/supabase/server.ts` | Cliente Supabase para o servidor |
| `app/lib/supabase/proxy.ts` | Atualização e verificação da sessão |
| `proxy.ts` | Integração do Proxy com o Next.js |

## 🟣 6. APRENDIZADO IMPORTANTE

Quando utilizamos Supabase SSR com Next.js, é importante manter o gerenciamento da sessão compatível entre o navegador, o servidor e o Proxy.

Misturar o cliente antigo com o gerenciamento de sessão por cookies pode provocar problemas de autenticação.

A utilização de `createBrowserClient` do pacote `@supabase/ssr` permite que o login trabalhe com o mesmo padrão de sessão esperado pelo Proxy.

## 🏁 7. CONCLUSÃO

O problema de autenticação do Funilaria App foi resolvido.

O login agora funciona corretamente e o usuário consegue acessar o Dashboard.

**Observação:** esta correção resolveu a autenticação e o gerenciamento da sessão. A migração dos dados do Dashboard e do cadastro de veículos do `localStorage` para o banco Supabase ainda deverá ser realizada em etapas futuras.

**Registro:** Erro solucionado e documentado para futuras consultas.

---