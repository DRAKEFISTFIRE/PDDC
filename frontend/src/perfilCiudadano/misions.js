export const missions = [
  {
    id: 1,
    key: "perfil",
    condicion: (usuario) => !!(usuario?.nombre && usuario?.apellido && usuario?.direccion && usuario?.fechaNacimiento),
    puntos: 20,
    xp: 20
  },
  {
    id: 2,
    key: "foto",
    condicion: (usuario) => !!usuario?.fotoPerfil && usuario.fotoPerfil !== "images/default-profile.png",
    puntos: 10,
    xp: 10
  },
  {
    id: 3,
    key: "primerTramite",
    condicion: (usuario) => usuario?.FormularisTramit && Object.values(usuario.FormularisTramit).some(arr => arr.length > 0),
    puntos: 20,
    xp: 20
  },
  {
    id: 4,
    key: "tresTramites",
    condicion: (usuario) => {
      if (!usuario?.FormularisTramit) return false;
      const totalTramites = Object.values(usuario.FormularisTramit)
        .reduce((acc, arr) => acc + (arr?.length || 0), 0);
      return totalTramites >= 3;
    },
    puntos: 40,
    xp: 40
  },
  {
    id: 5,
    key: "nivel5",
    condicion: (usuario) => (usuario?.nivel || 1) >= 5,
    puntos: 50,
    xp: 50
  },
  {
    id: 6,
    key: "denuncia",
    condicion: (usuario) => usuario?.FormularisTramit?.denunciasEnviadas?.length > 0,
    puntos: 20,
    xp: 20
  },
  {
    id: 7,
    key: "nivel12",
    condicion: (usuario) => (usuario?.nivel || 1) >= 12,
    puntos: 100,
    xp: 100
  }
];
