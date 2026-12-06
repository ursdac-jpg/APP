import json, sys, wave, re, os
# ANCIENNE CHAÎNE, voix Piper « Tom » seulement (film du 25/11/2026, remplacé le 03/12/2026). Denis, 05/12/2026 : la voix de TOUTES les vidéos est Kokoro « ff_siwis ».
# Les films se fabriquent avec docs/video_presentation/court/fabriquer.js (Kokoro par défaut). Ce script refuse de tourner, sauf essai volontaire avec VOIX_MOTEUR=piper, jamais pour un film posé.
if os.environ.get('VOIX_MOTEUR') != 'piper':
    sys.exit('Voix Piper abandonnée : utiliser court/fabriquer.js (voix Kokoro). Ce script ne sert plus.')
from piper import PiperVoice
from piper.config import SynthesisConfig
sp, = sys.argv[1:2]
blocs = json.load(open(sp + '/blocs.json', encoding='utf-8'))
voice = PiperVoice.load(sp + '/voix/fr_FR-tom-medium.onnx')
cfg = SynthesisConfig(length_scale=1.08)  # un peu plus lent, plus posé
PRON = [(r'\bAPP\b', 'A P P'), (r'\bCV\b', 'cé vé'), (r'\bPDF\b', 'pé dé éf'), (r'\bWord\b', 'Ouorde'), (r'\bIA\b', 'i a')]
for b in blocs:
    t = b['voix']
    for a, r in PRON: t = re.sub(a, r, t)
    with wave.open(f"{sp}/voix/blocs/{b['id']}.wav", 'wb') as w:
        voice.synthesize_wav(t, w, cfg)
print('ok', len(blocs))
