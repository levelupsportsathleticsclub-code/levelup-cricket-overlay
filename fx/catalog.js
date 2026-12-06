(() => {
  'use strict';

  const cricket = {
    wicket: 'Wicket', six: 'Vroom! Six', catch: 'Awesome Catch',
    win: 'Congratulations on the Win', 'run-out': 'Excellent Run Out', duck: 'Crying Duck'
  };
  const newCricket = {
    'free-hit': 'Free Hit', four: 'Bang! Four', stumped: 'Stumped',
    'caught-behind': 'Caught Behind', out: 'Out', fifty: 'Half-Century (50 Runs)',
    'hat-trick': 'Hat-Trick', 'hat-trick-ball': 'Hat-Trick Ball', 'all-out': 'All Out'
  };
  const groups = {
    volleyball: {
      name: 'Volleyball', equipment: 'volleyball',
      events: [
        ['monster-smash', 'Monster Smash', 'volley-spike'],
        ['ace-serve', 'Ace Serve', 'volley-serve'],
        ['incredible-block', 'Incredible Block', 'volley-block'],
        ['epic-rally', 'Epic Rally', 'volley-rally'],
        ['match-point', 'Match Point', 'point'],
        ['victory', 'Victory Celebration', 'trophy']
      ]
    },
    pickleball: {
      name: 'Pickleball', equipment: 'pickleball',
      events: [
        ['perfect-dink', 'Perfect Dink', 'pickle-dink'],
        ['epic-rally', 'Epic Rally', 'pickle-rally'],
        ['amazing-shot', 'Amazing Shot', 'pickle-drive'],
        ['match-point', 'Match Point', 'point'],
        ['game-winner', 'Game Winner', 'pickle-winner'],
        ['champions', 'Champions', 'trophy']
      ]
    },
    futsal: {
      name: 'Futsal', equipment: 'futsal',
      events: [
        ['goal', 'GOOOAL!', 'futsal-goal'],
        ['amazing-save', 'Amazing Save', 'futsal-save'],
        ['hat-trick', 'Hat-Trick', 'futsal-triple'],
        ['penalty-winner', 'Penalty Winner', 'futsal-penalty'],
        ['player-of-the-match', 'Player of the Match', 'futsal-award'],
        ['victory', 'Victory Celebration', 'trophy']
      ]
    },
    badminton: {
      name: 'Badminton', equipment: 'shuttle',
      events: [
        ['power-smash', 'Power Smash', 'badminton-smash'],
        ['ace', 'Ace', 'badminton-ace'],
        ['incredible-rally', 'Incredible Rally', 'badminton-rally'],
        ['match-point', 'Match Point', 'point'],
        ['tournament-champion', 'Tournament Champion', 'trophy']
      ]
    },
    baseball: {
      name: 'Baseball / Softball', equipment: 'baseball',
      events: [
        ['home-run', 'Home Run', 'baseball-homer'],
        ['strikeout', 'Strikeout', 'baseball-strikeout'],
        ['amazing-catch', 'Amazing Catch', 'baseball-catch'],
        ['grand-slam', 'Grand Slam', 'baseball-slam'],
        ['game-winner', 'Game Winner', 'baseball-winner']
      ]
    }
  };

  const events = {};
  for (const [id, name] of Object.entries(cricket)) events[id] = { id, name, sport: 'cricket', direct: true };
  for (const [id, name] of Object.entries(newCricket)) events[id] = { id, name, sport: 'cricket' };
  for (const [sport, group] of Object.entries(groups)) {
    for (const [slug, name, action] of group.events) {
      const id = sport + '-' + slug;
      events[id] = { id, sport, name, action, equipment: group.equipment };
    }
  }

  function sourcePath(id) {
    if (!Object.prototype.hasOwnProperty.call(events, id)) return 'live/';
    return events[id].direct ? id + '/' : 'live/?effect=' + encodeURIComponent(id);
  }

  window.levelUpCatalog = {
    events, sourcePath,
    sports: { cricket: 'Cricket', ...Object.fromEntries(Object.entries(groups).map(([key, group]) => [key, group.name])) }
  };
})();
