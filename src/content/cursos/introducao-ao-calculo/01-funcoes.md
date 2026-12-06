---
title: Funções e gráficos
lesson: 1
summary: O que é uma função, domínio e imagem, e como ler um gráfico.
goals:
  - Reconhecer quando uma relação é uma função
  - Encontrar o domínio de funções simples
  - Ler informações a partir do gráfico
list: lista-1
---

## O que é uma função

Uma **função** $f$ de um conjunto $A$ em um conjunto $B$ é uma regra que associa **a cada** elemento $x \in A$ **um único** elemento $f(x) \in B$. Escrevemos

$$
f : A \to B, \qquad x \mapsto f(x).
$$

O conjunto $A$ é o **domínio** de $f$, e o conjunto dos valores $f(x)$ efetivamente atingidos é a **imagem**.

Duas condições precisam valer ao mesmo tempo: todo $x$ do domínio tem imagem, e essa imagem é única. Se algum $x$ estiver associado a dois valores diferentes, a relação **não** é uma função.

## Domínio

Quando a função é dada só pela fórmula, o domínio é o maior conjunto de números reais em que a fórmula faz sentido. Os dois cuidados mais comuns são:

- não dividir por zero;
- não tirar raiz de índice par de número negativo.

**Exemplo 1.** Encontre o domínio de $f(x) = \dfrac{1}{x-3}$.

<details>
<summary>Ver solução</summary>

O denominador não pode ser zero: $x - 3 \neq 0$, ou seja, $x \neq 3$. Logo

$$
D(f) = \{x \in \mathbb{R} : x \neq 3\} = \mathbb{R} \setminus \{3\}.
$$

</details>

**Exemplo 2.** Encontre o domínio de $g(x) = \sqrt{4 - x^2}$.

<details>
<summary>Ver solução</summary>

Precisamos de $4 - x^2 \ge 0$, isto é, $x^2 \le 4$, o que acontece para $-2 \le x \le 2$. Logo $D(g) = [-2,\, 2]$.

</details>

## Gráfico

O **gráfico** de $f$ é o conjunto dos pontos $(x, f(x))$ do plano. Ele mostra de uma vez como a função se comporta: onde cresce, onde decresce, onde corta os eixos.

<figure class="plot">
<svg viewBox="0 0 420 300" role="img" aria-label="Gráficos de f(x) = x² − 1, uma parábola, e g(x) = 2x − 1, uma reta">
<line x1="0" y1="225.0" x2="420" y2="225.0" class="ax"/>
<line x1="190.9" y1="0" x2="190.9" y2="300" class="ax"/>
<path d="M7.6,46.5 L15.3,64.1 L22.9,81.0 L30.5,97.1 L38.2,112.5 L45.8,127.1 L53.5,141.0 L61.1,154.1 L68.7,166.5 L76.4,178.1 L84.0,189.0 L91.6,199.1 L99.3,208.5 L106.9,217.1 L114.5,225.0 L122.2,232.1 L129.8,238.5 L137.5,244.1 L145.1,249.0 L152.7,253.1 L160.4,256.5 L168.0,259.1 L175.6,261.0 L183.3,262.1 L190.9,262.5 L198.5,262.1 L206.2,261.0 L213.8,259.1 L221.5,256.5 L229.1,253.1 L236.7,249.0 L244.4,244.1 L252.0,238.5 L259.6,232.1 L267.3,225.0 L274.9,217.1 L282.5,208.5 L290.2,199.1 L297.8,189.0 L305.5,178.1 L313.1,166.5 L320.7,154.1 L328.4,141.0 L336.0,127.1 L343.6,112.5 L351.3,97.1 L358.9,81.0 L366.5,64.1 L374.2,46.5 L381.8,28.1 L389.5,9.0" class="c1"/>
<path d="M152.7,300.0 L420.0,37.5" class="c2"/>
<text x="347.5" y="52.5" class="l1">f(x) = x² − 1</text>
<text x="206.2" y="281.2" class="l2">g(x) = 2x − 1</text>
</svg>
<figcaption>Figura 1. A parábola f(x) = x² − 1 e a reta g(x) = 2x − 1.</figcaption>
</figure>

Na Figura 1, as duas curvas se cruzam nos pontos em que $x^2 - 1 = 2x - 1$, ou seja, $x^2 - 2x = 0$, que dá $x = 0$ ou $x = 2$.

> **Teste da reta vertical.** Uma curva no plano é gráfico de uma função se, e somente se, nenhuma reta vertical a corta em mais de um ponto. A circunferência $x^2 + y^2 = 1$, por exemplo, **não** é gráfico de função.

## Para fixar

1. A relação que associa cada aluno da turma à sua data de nascimento é uma função? E a que associa cada data aos alunos nascidos nela?
2. Encontre o domínio de $h(x) = \dfrac{\sqrt{x}}{x - 1}$.
