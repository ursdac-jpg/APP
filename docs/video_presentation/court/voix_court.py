import json, sys, wave, re, os
# Moteur de voix : Kokoro « ff_siwis » PAR DÉFAUT, seule voix de l'application (consignes 679 et 709 suite 10) ; Piper « Tom » seulement avec VOIX_MOTEUR=piper.
vt, vid = sys.argv[1:3]
moteur = os.environ.get('VOIX_MOTEUR', 'kokoro')
blocs = json.load(open(f'{vt}/{vid}/blocs.json', encoding='utf-8'))
# Prononciations : une seule liste pour les deux moteurs (écriture « comme ça se dit »).
PRON = [(r'\bAPP\b', 'A P P'), (r'\bCV\b', 'cé vé'), (r'\bPDF\b', 'pé dé éf'), (r'\bWord\b', 'Ouorde'), (r'\bChatGPT\b', 'tchatte gé pé té'), (r'\bPerplexity\b', 'Perplexité'), (r'\bIA\b', 'i a'),
        # Mots que le moteur prend pour de l'anglais (accent anglais au milieu d'une phrase française) : on les écrit « comme ça se dit » (02/12/2026, retour de Denis sur « Candidature express »).
        (r'\b[Ee]xpress\b', 'expresse'), (r'\b[Rr]ythme', lambda m: m.group(0).replace('ythme', 'itme')), (r'\b[Ww]eb\b', 'ouèbe'), (r'\b[Ss]can\b', 'skanne'), (r'\bInsee\b', 'Insé'),(r"\b[Dd]['’]aujourd['’]hui", 'de aujourd’hui'), (r'\b[Mm]ail\b', 'mèle'), (r'\bTimes New Roman\b', 'Taïmse Niou Romane')]
os.makedirs(f'{vt}/{vid}/blocs', exist_ok=True)
if moteur == 'kokoro':
    import soundfile as sf
    from kokoro_onnx import Kokoro
    dossier = os.environ.get('KOKORO_DOSSIER', 'C:/Users/Denis/essai_voix/modeles')
    k = Kokoro(f'{dossier}/kokoro-v1.0.onnx', f'{dossier}/voices-v1.0.bin')
else:
    from piper import PiperVoice
    from piper.config import SynthesisConfig
    voice = PiperVoice.load(f'{vt}/voix/fr_FR-tom-medium.onnx')
    cfg = SynthesisConfig(length_scale=1.08)
for b in blocs:
    t = b['voix']
    for a, r in PRON: t = re.sub(a, r, t)
    if moteur == 'kokoro':
        try:
            from kokoro_onnx.tokenizer import Tokenizer
            if '(en)' in Tokenizer().phonemize(t, 'fr-fr'): print('ATTENTION : un mot est lu en anglais dans', vid, b['id'], ':', t[:80])
        except Exception: pass
    sortie = f"{vt}/{vid}/blocs/{b['id']}.wav"
    if moteur == 'kokoro':
        s, sr = k.create(t, voice='ff_siwis', speed=0.95, lang='fr-fr')
        sf.write(sortie, s, sr)
    else:
        with wave.open(sortie, 'wb') as w:
            voice.synthesize_wav(t, w, cfg)
print('ok', len(blocs), moteur)
