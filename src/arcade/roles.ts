export const roleDurations = [1950, 2200, 2050] as const;

export const roles = {
  denticita: {
    title: ["Dentista", "Dentist"],
    actions: [
      ["Revisar", "Examine"],
      ["Pulir", "Polish"],
      ["Destello", "Sparkle"],
    ],
    demo: [0, 1, 0, 2],
    color: "#74ffe2",
    coat: 0xeffbff,
    trim: 0x00acb1,
    light: 0x64f9e2,
    metal: 0x106483,
  },
  ingen: {
    title: ["Ingeniero", "Engineer"],
    actions: [
      ["Programar", "Code"],
      ["Compilar", "Build"],
      ["Desplegar", "Deploy"],
    ],
    demo: [0, 1, 0, 2],
    color: "#66fce0",
    coat: 0x152a40,
    trim: 0x00a497,
    light: 0x21ffdf,
    metal: 0x225776,
  },
  vicoria: {
    title: ["Anfitrión", "Host"],
    actions: [
      ["Invitar", "Invite"],
      ["Bailar", "Dance"],
      ["Celebrar", "Celebrate"],
    ],
    demo: [0, 0, 1, 2],
    color: "#ffb2d4",
    coat: 0xfff0dd,
    trim: 0x9b3055,
    light: 0xff90b7,
    metal: 0xe69867,
  },
  merkurio: {
    title: ["Cajero", "Cashier"],
    actions: [
      ["Escanear", "Scan"],
      ["Cobrar", "Charge"],
      ["Imprimir", "Print"],
    ],
    demo: [0, 0, 1, 2],
    color: "#e1bcff",
    coat: 0x6731d5,
    trim: 0x381684,
    light: 0xbc88ff,
    metal: 0xf89922,
  },
  menudigitales: {
    title: ["Chef", "Chef"],
    actions: [
      ["Lanzar", "Toss"],
      ["Sazonar", "Season"],
      ["Servir", "Serve"],
    ],
    demo: [0, 1, 0, 2],
    color: "#ffb58e",
    coat: 0xfffcf5,
    trim: 0xd72d28,
    light: 0xffb544,
    metal: 0xb52c26,
  },
} as const;

// The game case uses the blue guide without a project costume.
export const playerRole = {
  title: ["Jugador", "Player"],
  actions: [
    ["Saltar", "Jump"],
    ["Girar", "Spin"],
    ["Saludar", "Wave"],
  ],
  color: "#fff170",
} as const;
