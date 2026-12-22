"""The shot list. Writes shots.json for gen.py. Order = priority."""
import json,sys,os; sys.path.insert(0,os.path.dirname(__file__)); from prompts import *
R='/opt/art/ref/'; J=[]
def s(n,p,acc,refs=(),w=1280,h=720,seed=1):
    J.append(dict(name=n,prompt=p.strip()+" "+STYLE.format(accent=acc),w=w,h=h,seed=seed,refs=[R+r+'.png' for r in refs]))
full="Full-length standing figure seen from the front, head to feet visible, relaxed pose with arms slightly away from the body, feet apart, realistic solid human anatomy and proportions, empty plain rice paper background. "
s('c_kuroda_1',full+KURODA+".","dark vermilion red on the inner collar",w=768,h=1024)
s('c_hana_2',full+HANA+", holding a long bamboo boat pole.","indigo blue on the headband",w=768,h=1024,seed=4)
s('c_guard_1',full+GUARD+", a katana in hand pointing down.","ember orange, barely visible",w=768,h=1024)
F="Cinematic wide 16:9 film frame, painting fills the whole frame edge to edge. "
same="Keep the exact same face, hair and clothes as the person in the reference image. "
two="Keep the exact same faces, hair and clothes as the people in the reference images. "
HALL="a vast dark candlelit hall of a feudal lord at night, rows of thick wooden pillars dissolving into black ink shadow, drifting candle smoke"
RIV="a misty grey river at dawn in light rain, reeds, mountains dissolving into fog"
VIL="a burned-down Japanese village, charred roof beams, drifting smoke and falling ash"
SHR="a small ruined wooden shrine beside a big old persimmon tree with orange fruit, dusk, steady rain"
V="vermilion red, only on the cord and candle glow"; I="deep indigo blue in the water"; O="glowing ember orange"; P="ripe persimmon orange, only on the fruit and Aki's scarf"; T="burning torchlight crimson orange"
# look tests, one per character
same_='Same person, same face, hair and clothes as in the reference image. '
RIG=("Full-length character turnaround sheet drawing, front view, standing straight and symmetrical, head to feet visible. Both arms stretched straight out diagonally downwards at 45 degrees far away from the body, clear empty gap between sleeves and body, hands closed into loose fists, legs apart with a clear gap between the feet. No sword, no scabbard, no weapon, no objects. Plain empty white background, no shadow, no splatter. ")
for n in ('ren','aki','guard','kuroda'): s('m_'+n,RIG+same_+"",'only what is in the reference image',[n],w=768,h=1024)
s('h_kuroda',F+same+"Medium shot of Lord Kuroda sitting cross-legged on a raised seat, facing the viewer, calm generous smile that does not reach the eyes, one hand open on his knee, in "+HALL+", tall candles left and right, dark behind him.",V,['kuroda'])
s('s_aki',F+same+"Medium shot of Aki, wounded and exhausted, leaning against a broken shrine pillar on the right side of the frame, holding a drawn katana low, wet hair, bandaged side, wary hurt eyes looking left, in "+SHR+".",P,['aki'])
s('title_a',F+same+"Very wide shot: on the right third of the frame Ren stands small, seen from behind, on a windy grassy hill beneath a great old persimmon tree with orange fruit, scabbard with a red cord at the hip, robe and hair blowing to the left. The entire left half of the frame is empty pale misty paper with only a faint suggestion of distant mountains.",P,['ren'])
s('r_wide',F+two+"Wide shot of "+RIV+". On the left Ren stands on a crooked wooden landing, seen from behind; on the right Hana the ferrywoman stands in her small wooden boat holding a long bamboo pole, blocking the way. Tiny figures in a huge landscape.",I,['ren','hana'])
s('h_wide',F+two+"Very wide symmetrical shot of "+HALL+". In the far centre Lord Kuroda sits on a raised seat before a painted dragon screen. In the foreground centre Ren kneels, small, seen from behind. Two long rows of tall candles lead to the lord, reflections on the polished floor.",V,['ren','kuroda'])
s('h_ren',F+same+"Medium shot of Ren kneeling formally on the floor, hands on thighs, head slightly bowed, looking up from under the brows to the right, troubled, in "+HALL+", candle glow from the right.",V,['ren'])
s('h_sword',F+"Close-up of two old hands in black silk sleeves offering a magnificent katana in a glossy black lacquered scabbard, held horizontally, a bright vermilion silk cord knotted around the scabbard with hanging tassels, dark candlelit hall behind.",V)
s('h_kuroda_c',F+same+"Extreme close-up of Lord Kuroda's face, half in shadow, candle flame reflected in heavy-lidded eyes, faint fatherly smile, unsettling.",V,['kuroda'])
s('r_hana',F+same+"Medium shot of Hana the ferrywoman standing in her boat gripping her bamboo pole with both hands across her body, chin raised, unimpressed, looking left, on "+RIV+".",I,['hana'])
s('r_ren',F+same+"Medium shot of Ren standing on a wooden landing looking right, a round white family crest on the chest of the dark kimono, black scabbard with red cord at the hip, wet hair, on "+RIV+".",I+", with a tiny touch of red on the scabbard cord",['ren'])
s('r_cross',F+"Very wide shot of "+RIV+": a small wooden ferry boat gliding in the middle distance, a ferrywoman in a straw cape standing at the stern pushing a long pole, a young samurai with a topknot sitting in the bow, soft reflections, immense empty mist.",I)
s('v_wide',F+"Very wide shot of "+VIL+", a muddy road leading into haze, arrows stuck in the walls. In the middle distance, seen from behind, a young samurai with a topknot in dark kimono and hakama walks beside a ferrywoman in a straw cape.",O)
s('v_arrow',F+"Close-up of a hand in a dark kimono sleeve touching a black-feathered arrow stuck deep in a charred wooden post, the shaft carries a small round white crest mark, ash falling, blurred burned houses behind.",O)
s('v_ren',F+same+"Medium shot of Ren in "+VIL+", looking to the right, jaw tight, shocked, ash on the shoulders.",O,['ren'])
s('v_hana',F+same+"Medium shot of Hana standing in "+VIL+", looking to the left, bitter and grieving, ash falling.",O,['hana'])
s('v_guard',F+same+"Medium full shot of the masked samurai guard stepping out of thick black smoke between burned houses, drawn katana held low at his side, menacing, facing the viewer, "+VIL+".",O,['guard'])
s('v_knees',F+"Medium shot of a defeated samurai guard about 30 years old kneeling in mud, black hood fallen back, black mask hanging broken at his neck, tired ordinary frightened face looking up to the left, his katana lying on the ground, in "+VIL+".",O,['guard'])
s('v_purse',F+"Close-up of two weathered working hands holding out a small worn cloth coin purse with a clumsy square orange patch sewn on it, drawstring open, a straw cape, blurred burned village behind.",O)
s('s_wide',F+"Very wide shot of "+SHR+" on a grassy hill. Aki, in a pale torn kimono and orange scarf, sits wounded on the shrine steps with a sword across the knees. Ren, in dark kimono with a topknot, stands at the left edge in the foreground, seen from behind, in the rain.",P,['ren','aki'])
s('s_ren',F+same+"Medium shot of Ren standing in the rain, soaked hair, looking right with open worry, black scabbard with red cord at the hip, in "+SHR+".",P+", tiny red on the scabbard cord",['ren'])
s('s_aki_c',F+same+"Close-up of Aki's face in the rain, wet hair over one eye, tired, a sad crooked half smile, looking left, dark shrine wood behind, persimmon branch out of focus.",P,['aki'])
s('s_ren_c',F+same+"Close-up of Ren's face in the rain, devastated by a realisation, lips parted, looking right, dark grey rain behind.",P,['ren'])
s('s_hana',F+same+"Medium shot of Hana climbing out of the rain into the frame holding up a paper lantern and a bundle of bandages, stern, in "+SHR+".",P+", warm lantern glow",['hana'])
s('s_letter',F+"Close-up of two hands holding an unfolded old Japanese letter, columns of loose abstract black brush marks, one large round vermilion wax-red seal at the bottom, raindrops on the paper, dark behind.","vermilion red, only the seal")
s('s_two',F+two+"Wide two-shot under the broken roof of "+SHR+": on the left Ren sits, on the right Aki sits bandaged, facing each other, a sheet of paper on the floor between them, rain falling in front.",P,['ren','aki'])
s('s_gate',F+two+"Memory scene in pale faded washes: at a big wooden castle gate in heavy rain at night, Ren on the left holding a paper umbrella hands a folded sealed letter to Aki on the right, both younger and smiling.","vermilion red, only the seal on the letter",['ren','aki'])
s('s_struck',F+same+"Medium shot of Aki down on one knee in wet grass clutching the left upper arm, face turned away in pain, katana fallen beside, rain, "+SHR+".",P,['aki'])
s('s_throat',F+two+"Medium two-shot in profile in heavy rain: on the left Ren stands with empty open hands and bowed head, sword dropped on the ground; on the right Aki holds a katana blade close to Ren's neck with shaking arms, anguished, about to cry.",P,['ren','aki'])
s('t_torch',F+"Wide night shot looking down a dark hill path in the rain: a long line of dozens of burning torches carried by black silhouettes of armed men climbs towards the viewer, smoke, tall grass, persimmon branches framing the top.",T)
s('t_ren',F+same+"Close-up of Ren at night lit from below left by torchlight, rain, looking right, torn and decided, dark behind.",T,['ren'])
s('t_aki',F+same+"Close-up of Aki at night lit by torchlight from the right, rain, looking straight at the viewer, waiting for an answer.",T,['aki'])
s('o_fall',F+"Close-up at ground level of wet autumn grass at night in the rain: an open still hand in a torn pale sleeve and an orange scarf, one single ripe persimmon fallen beside the fingers. Quiet, mournful, no blood.","persimmon orange on the fruit and scarf")
s('o_burn',F+"Close-up of a hand in a dark sleeve holding an old letter with a round red seal as flames eat its edge, sparks and black ash rising into darkness.",T)
s('o_ren',F+same+"Close-up of Ren kneeling in "+HALL+", hollow empty eyes staring down, deep shadows under the eyes, an old man's hand resting on Ren's shoulder.",V,['ren'])
s('e_boat',F+"Wide night shot in rain on a black river: a small boat pulling away into mist, Hana the ferrywoman in a straw cape at the pole, Aki in a pale kimono and orange scarf standing and looking back towards torches and fire on the far hill.",T,['hana','aki'])
s('e_snow',F+"Very wide shot of a snowy mountain pine forest at blue dusk, a tiny campfire under a leaning tree, a lone wanderer in a wide straw hat and ragged dark cloak sitting beside it, soft falling snow, huge empty white space.","small warm orange of the campfire")
s('e_ren',F+same+"Medium shot of an older, thinner Ren with light stubble and loose untied hair, wearing a wide conical straw hat and a ragged dark cloak, looking down to the lower right with a small surprised smile, snowfall, pine forest.","persimmon orange, a faint firelight glow on the face",['ren'])
s('e_ren0',F+same+"Medium shot of an older, thinner Ren with light stubble and loose untied hair, wearing a wide conical straw hat and a ragged dark cloak, sitting by a small campfire at blue dusk, watchful, looking over the shoulder to the left, snowfall, pine forest.","persimmon orange, a faint firelight glow on the face",['ren'])
s('e_fruit',F+"Close-up of one ripe orange persimmon placed carefully on a flat stone in fresh snow beside a peeled wooden practice stick, a single line of footprints leading away into falling snow and pine trees, dead campfire embers.","ripe persimmon orange, only on the fruit")
s('g_enter',F+two+"Wide low shot from inside "+HALL+": the great doors stand open, white dawn light and mist pour in, Ren on the left and Aki on the right walk in side by side towards the viewer, long shadows on the polished floor.",'pale gold dawn light, and orange on the scarf',['ren','aki'])
s('g_aki',F+same+"Medium shot of Aki standing in "+HALL+", holding an unfolded letter with a round red seal in both hands and reading aloud, mouth open, fierce.",'pale gold candlelight, orange on the scarf, red on the seal',['aki'])
s('g_ren',F+same+"Medium shot of Ren standing upright in "+HALL+", steady and calm at last, looking right, hand on the hilt of the sword at the hip, scabbard with red cord.",V,['ren'])
s('g_kuroda',F+same+"Medium full shot of Lord Kuroda risen to his feet, a drawn katana in his right hand, the smile gone, cold fury, black silk robes spreading, in "+HALL+", candles blown sideways.",V,['kuroda'])
s('g_sword',F+"Close-up of a kneeling samurai's two hands in dark charcoal sleeves gently laying a bare katana down on a polished dark wooden floor, beside its black scabbard with a vermilion cord, candlelight reflections.",V)
s('g_floor',F+"Close-up low on a polished dark wooden floor: a katana and its black scabbard with a vermilion cord laid down carefully, and behind it many swords and spears being laid on the floor by kneeling men, candlelight reflections.",V)
s('g_men',F+"Wide shot of two rows of Kuroda's armed guards in black kimono standing between pillars in "+HALL+", uncertain, looking at each other, some lowering their spears.",V,['guard'])
s('g_guard',F+"Medium shot of a samurai guard about 30 years old in black kimono, black mask pulled down around his neck, ordinary tired honest face, kneeling and laying his katana on the floor with both hands, in "+HALL+".",V,['guard'])
s('g_steward',F+"Medium shot of a very old thin bald steward in plain grey robes, bent back, holding a small square seal box in both hands, trembling but resolute, in "+HALL+".",V)
s('g_tree',F+"Wide shot of a sunlit hill in golden autumn haze with a great persimmon tree full of orange fruit: two small children sparring with sticks under it, and in the foreground, seen from behind sitting on the grass, Ren with a topknot in a plain grey kimono and Aki with loose shoulder-length hair and orange scarf.",P,['ren','aki'])
s('g_two',F+two+"Medium two-shot of Ren and Aki sitting side by side on the grass in soft autumn light, relaxed, Aki laughing and biting a persimmon, Ren smiling quietly and looking at Aki, persimmon branches above.",P,['ren','aki'])
KA="a ten year old child with messy short black hair, a small orange scarf, patched pale kimono, bare feet"; KR="a ten year old child with black hair tied up in a small topknot, dark grey patched kimono, bare feet"
s('p_tree',F+f"Wide shot of a grassy hill in golden autumn haze with a great persimmon tree full of orange fruit and a small wooden shrine: two children in the distance fence with long sticks under the tree, one is {KR}, the other is {KA}.",P)
s('p_aki',F+f"Low angle medium shot of {KA}, grinning proudly, one front tooth missing, a long stick resting on the shoulder, looking down to the left, persimmon branches and pale sky behind.",P)
s('p_ren',F+f"High angle medium shot of {KR}, sitting in tall grass having just fallen, holding a stick, frowning up to the right but about to laugh, fallen leaves.",P)
s('p_hands',F+"Close-up of two small children's hands with little fingers hooked together in a promise, one sleeve dark grey, one sleeve pale, two sticks leaning behind, persimmon fruit and falling leaves out of focus.",P)
# duel plates, no people
N=" Empty of people. Flat open ground across the lower quarter of the frame, seen straight from the side at eye level, big empty pale space in the middle."
s('d_village',F+"Side view stage of "+VIL+", charred house skeletons left and right, smoke."+N,O)
s('d_shrine',F+"Side view stage of "+SHR+", shrine on the far right, tree on the far left with branches reaching over the top, wet grass."+N,P)
s('d_torch',F+"Side view stage of "+SHR+" at night, a row of burning torches in the misty distance, shrine on the far right."+N,T)
s('d_hall',F+"Side view stage of "+HALL+", tall candle stands and pillars left and right, pale smoky glow in the middle, polished floor."+N,V)
J.sort(key=lambda j: 0 if j['name'][0]=='c' or j['name'][:2]=='m_' or j['name'] in('h_kuroda','s_aki','title_a') else 1 if j['name'][:2]=='d_' else 2)
json.dump(J,open('/opt/art/shots.json','w')); print(len(J))
