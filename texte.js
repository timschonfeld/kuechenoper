// Hier lassen sich Kurse, Gruß und Nachricht ändern.
const TEXTE = {
  name: 'Rika',
  // Kurse, die am Ende zur Wahl stehen. bild: it, in, or, bu, x (x = eigener Wunsch mit Textfeld)
  kurse: [
    { bild: 'it', name: 'Italienischer Kochkurs', oper: 'Così fan Pasta' },
    { bild: 'in', name: 'Indischer Kochkurs', oper: 'Masala Butterfly' },
    { bild: 'or', name: 'Orientalischer Kochkurs', oper: 'Die Entführung aus dem Basar' },
    { bild: 'bu', name: 'Burger-Kochkurs', oper: 'Der fliegende Burger' },
    { bild: 'x', name: '', oper: 'Die Unvollendete' }
  ],
  gutscheinTitel: 'Gutschein',
  gutscheinText: 'ein gemeinsamer Kochkurs',
  gruss: 'Das Messer hast du schon. Jetzt kochen wir damit.',
  absender: '',            // z. B. 'Dein …' – leer lassen blendet die Zeile aus
  nachricht: k => `Die Oper ist aus, das Phantom ist gefasst! Ich habe gewählt: ${k}. Wann geht’s los?`
};
