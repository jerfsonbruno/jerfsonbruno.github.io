---
title: 'Limites: a ideia intuitiva'
lesson: 2
summary: O que significa uma função se aproximar de um valor, e como calcular limites simples.
goals:
  - Entender o que significa o limite de f(x) quando x tende a um número a
  - Estimar um limite com uma tabela de valores
  - Calcular limites simples com fatoração
list: lista-1
---

## Chegando perto sem chegar

Considere a função

$$
f(x) = \frac{x^2 - 1}{x - 1}.
$$

Ela **não está definida** em $x = 1$, porque o denominador se anula. Mesmo assim, podemos perguntar: o que acontece com $f(x)$ quando $x$ fica **cada vez mais perto** de $1$?

| $x$ | $0{,}9$ | $0{,}99$ | $0{,}999$ | $1{,}001$ | $1{,}01$ | $1{,}1$ |
|---|---|---|---|---|---|---|
| $f(x)$ | $1{,}9$ | $1{,}99$ | $1{,}999$ | $2{,}001$ | $2{,}01$ | $2{,}1$ |

Pela tabela, $f(x)$ se aproxima de $2$, tanto pela esquerda quanto pela direita. Escrevemos

$$
\lim_{x \to 1} \frac{x^2 - 1}{x - 1} = 2.
$$

## A definição informal

Dizemos que $\displaystyle\lim_{x \to a} f(x) = L$ quando os valores de $f(x)$ ficam **tão próximos de $L$ quanto quisermos**, desde que $x$ esteja suficientemente próximo de $a$, **com $x \neq a$**.

O valor de $f$ no próprio ponto $a$ não importa para o limite: a função pode nem estar definida lá, como no exemplo acima.

## Calculando com álgebra

A tabela sugere o valor, mas não prova. No exemplo, a fatoração resolve:

$$
\frac{x^2 - 1}{x - 1} = \frac{(x-1)(x+1)}{x - 1} = x + 1, \quad \text{para } x \neq 1.
$$

Como o limite só olha para $x \neq 1$, temos $\displaystyle\lim_{x \to 1} (x + 1) = 2$.

**Exemplo.** Calcule $\displaystyle\lim_{x \to 3} \frac{x^2 - 9}{x - 3}$.

<details>
<summary>Ver solução</summary>

Fatorando, $x^2 - 9 = (x-3)(x+3)$. Para $x \neq 3$,

$$
\frac{x^2 - 9}{x - 3} = x + 3 \quad\Longrightarrow\quad \lim_{x \to 3} \frac{x^2 - 9}{x - 3} = 3 + 3 = 6.
$$

</details>

## Limites laterais

Às vezes a função se aproxima de valores diferentes pela esquerda e pela direita. Escrevemos $\lim_{x \to a^-} f(x)$ para o limite pela esquerda e $\lim_{x \to a^+} f(x)$ para o limite pela direita.

> O limite $\lim_{x \to a} f(x)$ existe **se, e somente se,** os dois limites laterais existem e são iguais.

Por exemplo, para $f(x) = \dfrac{|x|}{x}$ temos $f(x) = -1$ se $x < 0$ e $f(x) = 1$ se $x > 0$. Os limites laterais em $0$ são $-1$ e $1$, diferentes, então $\lim_{x \to 0} f(x)$ **não existe**.
