# 🚀 Earth Vanguard: Star Defense 2D

Um jogo de tiro espacial arcade (*Shoot 'Em Up* vertical 2D) de ritmo acelerado, desenvolvido com **HTML5 Canvas**, **JavaScript Moderno (ES Modules)** e **Web Audio API** sintetizado em tempo real.

![HTML5](https://img.shields.io/badge/HTML5-Canvas-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES_Modules-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-Bundler-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![GitHub Pages](https://img.shields.io/badge/Deploy-GitHub_Pages-222222?style=for-the-badge&logo=githubpages&logoColor=white)

---

## 🎮 Visão Geral do Jogo

Em **Earth Vanguard**, a Terra está sob um ataque alienígena implacável. No comando do caça estelar de defesa avançada da vanguarda terrestre, sua missão é repelir os invasores através dos diversos biomas do planeta e derrotar os 10 comandantes inimigos antes que o planeta seja conquistado.

### 🌟 Principais Recursos:
- **Mundo 1 Completo (Terra)**: 10 fases progressivas com biomas temáticos (Floresta, Canyons, Montanhas Nevadas, Oceano, Cidades em Ruínas, Deserto, Vulcão, Zona Alienígena, Fortaleza e Órbita).
- **10 Chefes Únicos**: Cada fase conta com um chefe ou mini-boss exclusivo com padrões de tiros dinâmicos, barras de vida customizadas e fases de fúria (*Rage Mode*):
  1. *Iron Wolf* (Floresta)
  2. *Sparrow Guardian* (Canyon)
  3. *Mountain Fang* (Montanhas)
  4. *Aqua Viper* (Oceano)
  5. *Urban Reaper* (Ruínas Urbanas)
  6. *Raven Striker* (Deserto)
  7. *War Hammer* (Vulcão)
  8. *Xeno Hunter* (Zona Xeno)
  9. *Dread Talon* (Fortaleza Orbital)
  10. *Terra Breaker* (Órbita Terrestre - Chefe Final do Mundo 1)
- **Arsenal e Habilidades Especiais**:
  - **Tiro Automático & Overdrive**: Disparo veloz e contínuo com evolução de poder de fogo.
  - **Pulso EMP (Tecla Q)**: Anula instantaneamente projéteis inimigos na tela.
  - **Escudo de Energia (Tecla W)**: Garante invulnerabilidade temporária contra colisões e tiros.
  - **Salva de Mísseis Teleguiados (Tecla E)**: Lança múltiplos mísseis teleguiados em direção aos alvos prioritários.
- **Sistema de Power-Up Dinâmico**: Abater 10 naves inimigas atrai uma nave especial de suprimentos com power-ups de dano e cura.
- **Áudio Procedural em Tempo Real**: Efeitos sonoros de tiros, explosões, alertas e trilhas geradas via **Web Audio API** sem latência e sem downloads pesados.
- **Visual Arcade com Efeitos CRT**: Estética retrô com vinheta e scanlines configuráveis.

---

## 🕹️ Controles

| Ação | Controle (Teclado / Mouse / Touch) |
| :--- | :--- |
| **Movimento** | Mover o Mouse / Arrastar o Dedo na Tela |
| **Disparo Principal** | 100% Automático e Contínuo |
| **Pulso EMP** | Tecla `Q` |
| **Escudo de Energia** | Tecla `W` |
| **Mísseis Teleguiados** | Tecla `E` |
| **Ligar/Desligar Áudio** | Botão no canto superior direito (`🔊`) |

---

## 💻 Como Executar Localmente

### Pré-requisitos
- [Node.js](https://nodejs.org/) (versão LTS recomendada)

### Passo a passo:

1. **Clone o repositório:**
   ```bash
   git clone https://github.com/SEU_USUARIO/SEU_REPOSITORIO.git
   cd SEU_REPOSITORIO
   ```

2. **Instale as dependências:**
   ```bash
   npm install
   ```

3. **Inicie o servidor de desenvolvimento:**
   ```bash
   npm run dev
   ```

4. **Gerar build de produção otimizado:**
   ```bash
   npm run build
   ```

---

## 🌐 Publicação no GitHub Pages

Este repositório já possui configuração automatizada com **GitHub Actions** em `.github/workflows/deploy.yml`.

### Como ativar:
1. No seu repositório no GitHub, acesse a aba **Settings** > **Pages**.
2. Em **Build and deployment** > **Source**, selecione **GitHub Actions**.
3. A cada commit na branch `main` ou `master`, o build e deploy serão feitos automaticamente!

---

## 🔒 Segurança e Boas Práticas

- Arquivos executáveis locais (`.bat`, `.cmd`, `.ps1`), caches de build, logs de depuração e potenciais chaves/credenciais estão estritamente isolados no `.gitignore`.
- O código do jogo opera 100% no lado do cliente (Client-side Canvas), garantindo segurança e máxima performance.

---

## 📄 Licença

Distribuído sob a licença [MIT](LICENSE).

Jogue e teste em: https://dfirzen.github.io/earth-vanguard/
