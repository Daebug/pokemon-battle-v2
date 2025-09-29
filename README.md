# Cosmic Pokémon Battle

A cosmic-themed Pokémon battle application built with React, featuring a complete Pokédex browser, team builder, and turn-based battle system with AI opponents.

## Features

### Pokédex

- Browse and search through Pokémon from the PokeAPI
- View detailed stats, abilities, types, and moves
- Pagination support for browsing large lists
- Filter by type and search by name
- View Pokémon evolution chains

### Favorites

- Mark Pokémon as favorites for quick access
- Persistent storage using localStorage
- View all favorited Pokémon in one place

### Team Builder

- Create custom teams of up to 6 Pokémon
- Name and manage multiple teams
- Add/remove Pokémon from teams
- Teams saved locally in browser storage

### Battle System

- Turn-based battle mechanics inspired by Pokémon games
- Type effectiveness calculations (super effective, not very effective, no effect)
- Damage calculation based on stats (Attack, Defense, Special Attack, Special Defense)
- AI opponent with three difficulty levels (Easy, Normal, Hard)
- STAB (Same Type Attack Bonus) mechanic
- Accuracy checks and critical hits
- Speed-based turn order

### Battle History

- Track all completed battles
- View battle logs with detailed turn-by-turn results
- Filter and search through battle history
- Persistent storage

## Tech Stack

- **React 19** - UI framework
- **React Router DOM** - Navigation and routing
- **Tailwind CSS 4** - Utility-first styling with custom cosmic theme
- **Framer Motion** - Animations and transitions
- **Axios** - HTTP client for API requests
- **Lucide React** - Icon library
- **Vite** - Build tool and development server
- **JSON Server** - Local API fallback
- **date-fns** - Date formatting utilities

## Project Structure

```
src/
├── components/
│   ├── battle/          # Battle-related components
│   │   ├── BattleArena.jsx
│   │   ├── BattleControls.jsx
│   │   ├── BattleHistory.jsx
│   │   ├── PokemonBattleCard.jsx
│   │   └── TeamBattle.jsx
│   ├── common/          # Reusable UI components
│   │   ├── Button.jsx
│   │   ├── Card.jsx
│   │   ├── Loading.jsx
│   │   ├── Modal.jsx
│   │   ├── Pagination.jsx
│   │   └── SearchFilter.jsx
│   ├── layout/          # Layout components
│   │   ├── Footer.jsx
│   │   ├── Header.jsx
│   │   ├── Layout.jsx
│   │   └── Navigation.jsx
│   ├── pokedex/         # Pokédex components
│   │   ├── PokedexList.jsx
│   │   └── PokemonCard.jsx
│   ├── pokemon/         # Pokémon detail components
│   │   ├── PokemonDetail.jsx
│   │   ├── PokemonEvolution.jsx
│   │   └── PokemonStats.jsx
│   └── teams/           # Team management components
│       ├── TeamCard.jsx
│       └── TeamCreator.jsx
├── context/             # React Context providers
│   ├── BattleHistoryContext.jsx
│   ├── FavoritesContext.jsx
│   └── TeamContext.jsx
├── pages/               # Page components
│   ├── Battle.jsx
│   ├── Favorites.jsx
│   ├── History.jsx
│   ├── Home.jsx
│   ├── Pokedex.jsx
│   ├── PokemonDetails.jsx
│   └── Teams.jsx
├── services/            # API and business logic
│   ├── api.js           # PokeAPI integration
│   ├── battleLogic.js   # Battle mechanics
│   └── localStorage.js  # Browser storage utilities
├── App.jsx
└── main.jsx
```

## Installation

1. Install dependencies:

```bash
npm install
```

## Available Scripts

### `npm run dev`

Starts the Vite development server at `http://localhost:5173`

### `npm run build`

Creates an optimized production build in the `dist/` folder

### `npm run preview`

Preview the production build locally

### `npm run lint`

Run ESLint to check code quality

### `npm run server`

Start the JSON Server on port 3001 (fallback API with local Pokémon data)

## Development

To run the application in development mode:

1. Start the development server:

```bash
npm run dev
```

2. (Optional) Start the JSON Server for local API fallback:

```bash
npm run server
```

3. Open `http://localhost:5173` in your browser

## API Integration

The application uses two data sources:

1. **PokeAPI** (`https://pokeapi.co/api/v2`) - Primary data source for Pokémon information
2. **Local JSON Server** (`http://localhost:3001`) - Fallback when PokeAPI is unavailable or rate-limited

The app automatically falls back to the local server if PokeAPI requests fail.

## State Management

- **Context API** - Used for global state management
  - `FavoritesContext` - Manages favorite Pokémon
  - `TeamContext` - Manages custom teams
  - `BattleHistoryContext` - Tracks battle records
- **localStorage** - Persists user data across sessions

## Battle Mechanics

### Damage Calculation

Damage is calculated using a simplified version of the Pokémon games formula:

- Base damage from attacker's stats and move power
- Type effectiveness multipliers (2x, 0.5x, 0x)
- STAB (Same Type Attack Bonus) - 1.5x when move type matches Pokémon type
- Random factor (0.85 - 1.0)
- Critical hit chance (1/16)

### AI Difficulty

- **Easy**: Tends to select weaker moves
- **Normal**: Random move selection
- **Hard**: Prefers stronger moves and receives stat bonuses

### Turn Order

Determined by Speed stat, with faster Pokémon attacking first

## Styling

The application uses a cosmic space theme with:

- Custom color palette (cosmic blue, purple, pink, green)
- Space-themed background gradients
- Glassmorphism effects
- Smooth animations via Framer Motion
- Responsive design for mobile and desktop

## Browser Support

Modern browsers with ES6+ support:

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
