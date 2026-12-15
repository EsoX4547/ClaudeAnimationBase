import json
from faster_whisper import WhisperModel
m=WhisperModel('small',compute_type='int8')
seg,_=m.transcribe('voice_raw.wav',word_timestamps=True,language='en')
W=[]
for s in seg:
  for w in s.words: W.append({'w':w.word.strip(),'s':round(w.start,2),'e':round(w.end,2)})
json.dump(W,open('words_raw.json','w'))
print(' '.join(f"{w['w']}[{w['s']}-{w['e']}]" for w in W))
