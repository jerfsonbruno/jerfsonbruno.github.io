---
title: 'Derivada: taxa de variação instantânea'
lesson: 3
summary: A derivada como limite da taxa de variação média e como inclinação da reta tangente.
goals:
  - Escrever a derivada como um limite
  - Interpretar a derivada como inclinação da reta tangente
  - Calcular a derivada de polinômios simples pela definição
---

## Da taxa média à taxa instantânea

Se $f$ é uma função, a **taxa de variação média** de $f$ entre $x$ e $x + h$ é

$$
\frac{f(x + h) - f(x)}{h}.
$$

Geometricamente, ela é a inclinação da reta **secante** que passa pelos pontos $(x, f(x))$ e $(x + h, f(x + h))$. Quando $h$ fica cada vez menor, a secante se aproxima da reta **tangente**.

## Definição

A **derivada** de $f$ no ponto $x$ é

$$
f'(x) = \lim_{h \to 0} \frac{f(x + h) - f(x)}{h},
$$

quando esse limite existe. Ela mede a taxa de variação **instantânea** de $f$ e é a inclinação da reta tangente ao gráfico no ponto $(x, f(x))$.

**Exemplo.** Calcule a derivada de $f(x) = x^2$ pela definição.

<details>
<summary>Ver solução</summary>

$$
\frac{f(x+h) - f(x)}{h} = \frac{(x+h)^2 - x^2}{h} = \frac{2xh + h^2}{h} = 2x + h \quad (h \neq 0).
$$

Logo

$$
f'(x) = \lim_{h \to 0} (2x + h) = 2x.
$$

Em $x = 3$, por exemplo, a tangente à parábola $y = x^2$ tem inclinação $f'(3) = 6$.

</details>

## Reta tangente

Conhecendo $f'(a)$, a reta tangente ao gráfico de $f$ no ponto $(a, f(a))$ é

$$
y = f(a) + f'(a)\,(x - a).
$$

Para $f(x) = x^2$ em $a = 3$: $y = 9 + 6(x - 3)$, ou seja, $y = 6x - 9$.

## Primeiras regras

Repetir a conta acima para cada função seria cansativo. As regras a seguir saem da definição e serão provadas na próxima aula:

| Função | Derivada |
|---|---|
| $c$ (constante) | $0$ |
| $x^n$ | $n\,x^{n-1}$ |
| $c\,f(x)$ | $c\,f'(x)$ |
| $f(x) + g(x)$ | $f'(x) + g'(x)$ |

**Exemplo.** Se $p(x) = 4x^3 - 5x + 2$, então $p'(x) = 12x^2 - 5$.
