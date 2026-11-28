// Stages for Gobble Dash: one job, where the run takes place.
// Farmyard, then barn, then kitchen — each with its own palette,
// backdrop props and hazards. The turkey runs one long farmyard
// that gets hotter and sharper the closer dinner gets.
window.GD = window.GD || {};
(function (GD) {
  'use strict';

  var C = GD.Config;

  var STAGES = {
    farmyard: {
      name: 'THE FARMYARD',
      skyTop: '#f9b54a',
      skyBottom: '#fde9b8',
      sun: '#fff3c4',
      groundTop: '#8a9a4b',
      groundBottom: '#5d6e33',
      groundLine: '#4c5c28',
      accent: '#c96a1e',
      backdrop: 'farm',
    },
    barn: {
      name: 'THE BARN',
      skyTop: '#7a4a28',
      skyBottom: '#b07a42',
      sun: '#ffd98a',
      groundTop: '#a97e4a',
      groundBottom: '#7c5a30',
      groundLine: '#5f4423',
      accent: '#e0a83c',
      backdrop: 'barn',
    },
    kitchen: {
      name: 'THE KITCHEN',
      skyTop: '#5e3a5e',
      skyBottom: '#a85a4a',
      sun: '#ffe9a8',
      groundTop: '#b98d5f',
      groundBottom: '#8a6242',
      groundLine: '#6b4a30',
      accent: '#e8532f',
      backdrop: 'kitchen',
    },
  };

  // Which stage a distance in metres belongs to, and the stage after it.
  function stageAt(metres) {
    var list = C.stages;
    for (var i = 0; i < list.length; i++) {
      if (metres < list[i].endMetre) return STAGES[list[i].id];
    }
    return STAGES.kitchen;
  }

  function stageIndex(metres) {
    var list = C.stages;
    for (var i = 0; i < list.length; i++) {
      if (metres < list[i].endMetre) return i;
    }
    return list.length - 1;
  }

  // The id ('farmyard' | 'barn' | 'kitchen') for spawn tables.
  function stageIdAt(metres) {
    return C.stages[stageIndex(metres)].id;
  }

  GD.Stages = {
    defs: STAGES,
    at: stageAt,
    indexAt: stageIndex,
    idAt: stageIdAt,
  };
})(window.GD);
