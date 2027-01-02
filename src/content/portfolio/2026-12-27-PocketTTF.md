---
title: "Pocket TTF"
kind: quest
github: "https://github.com/ameroyer/pocket-ttf"
hf_demo: "https://huggingface.co/spaces/ameroyer/pocket-ttf"
hf_model: "https://huggingface.co/ameroyer/pocket-ttf"
date: 2026-12-27
languages: [c, webassembly, javascript]
thumb: /images/thumbs/portfolio/pocketttf.png
share_image: /images/thumbs/portfolio/pocketttf.png
twitter_summary: "Fitting a whole text-to-speech model inside a 2.5 MB font file, to build speech-based font effects as you type."
toc: true
---

<div class="summary">
  <em>Pocket TTF</em> is a font that packs a tiny text-to-speech model: The font file holds a <b>complete text-to-speech network</b>: <a href="https://github.com/kyutai-labs/pocket-tts">Pocket TTS</a>, developed at <a href="https://kyutai.org">Kyutai</a>. The demo below opens the font and runs the network on your device, so nothing you type is sent anywhere. The louder a letter is said, the taller it gets, and the slower a word is said, the wider it gets. The demo also shows two more styles: <em>Ocean</em>, where the loudness becomes waves, and <em>Vowels</em>.
  <ul>
    <li><span class="pros">Pros (+):</span> Pocket TTF is a 2.5 MB file, about 40 times faster than real time on my laptop, on the processor alone. A version with a much smaller network, <code>Pocket TTF Tall</code>, is a 2.6 MB file, which works as a proper font for your text editor or web browser.</li>
    <li><span class="cons">Cons (-):</span> English only. I have mostly tested the page in Chrome and the Tall fonts on a Mac, not in Word, on Windows or on phones.</li>
  </ul>
</div>

<iframe class="space" src="https://ameroyer-pocket-ttf.static.hf.space/?post" title="Pocket TTF demo, on Hugging Face" allow="autoplay"></iframe>
<script src="/files/pocketttf/figures.js"></script>


## <i class="fas fa-font"></i> A voice inside a font

### Where do you hide a neural network in a font?

A `.ttf` file is a small archive of _tables_: `glyf` holds the outlines of the letters, `cmap` says which character uses which outline, and so on. **Programs skip the tables they don't know**, so we can just add our own, `PTTS`, which in our case will contain the TTS weights, two voice conditionings, the token list and the program, which account for **roughly 98.6% of the font file** (the rest being the actual letters of the font).

<div class="figure"><div data-fig="file"></div><p><b>Figure 1:</b> What is inside Pocket TTF Light, to scale.</p></div>


**Weights.** The network has 1.9 million weights, which would take 7.7 MB as 32-bit numbers. Instead, I use standard 8-bit post-training quantization (PTQ): A weight matrix $W$ is stored as whole numbers $Q$ between -127 and 127, with one scale $s_i$ per row, since some rows have much larger weights than others:

$$
W_{ij} \approx s_i \, Q_{ij}, \qquad s_i = \frac{\max_j |W_{ij}|}{127}
$$


**Voices.** The voice conditionings in the font are not stored as audio recordings, but rather as their KV caches, after feeding roughly 10s of audio to the original Pocket TTS, about 150 KB per voice. After loading them, the network believes it has just been talking as Anna, and simply goes on.


 _Pocket TTF_ comes in three sizes, based on Pocket TTS releases:

| Font | Weights | File | Vowels read correctly (see [Vowels](/portfolio/2026-12-27-pocketttf/#vowels)) |
| --- | --- | --- | --- |
| Light | 1.9 million | 2.5 MB | 78% |
| Regular | 6.9 million | 7.9 MB | 88% |
| Bold | 18.2 million | 21 MB | 88% |


### How the network speaks

The text is cut into _tokens_, i.e. words or pieces of words ("something" becomes "some" + "thing"). Then the network works in steps of 80 milliseconds of sound:

<div class="figure"><div data-fig="step"></div><p><b>Figure 2:</b> One step of Pocket TTS, with the number of multiplications each part needs.</p></div>

1. The _transformer_ reads everything so far (voice, text, and the sound already made) and sums it up in a vector of dimension 64.
2. The _flow_, a small network, uses these numbers as conditioning to turn random noise into _latents_: 32 floats that describe the next bit of sound.
3. The _decoder_ then turns the latents into 1,920 audio samples, i.e. 80 ms at 24,000 samples per second.

The latents then go back into the transformer for the next step. With $z_t$ the latent of step $t$ and $\varepsilon_t$ the noise:

$$
z_t = \text{flow}\big(\text{transformer}(\text{voice}, \text{text}, z_1, \dots, z_{t-1}),\ \varepsilon_t\big)
$$

As the flow is generative, a sentence can be pronounced in several ways: Each noise draw gives another _reading_ (this is what the _New take_ button does). Here is a real sentence, with the latents at the bottom and what the decoder made of them on top:

<div class="figure"><div data-fig="latents"></div><p><b>Figure 3:</b> “My tiny font can really talk, so please type something.” Each column is one latent, so one step of 80 ms.</p></div>

**Note:** At each step, choosing the latent (transformer and flow) takes 1.4 million multiplications, and turning it into audio takes 31 million. In other words, **96% of the effort is spent in the decoder**. This will be relevant once we want to use the font in a simple text editor.

### Running the hidden weights

**A font can't start a program by itself**, and it can't play a sound. In a text editor, Pocket TTF is just a rounded font with a big secret (but we will fix this [below](/portfolio/2026-12-27-pocketttf/#but-is-it-a-real-font)).

To play the actual sounds produced by the font in a webpage, the font also contains a small script (25 KB) in [WebAssembly](https://webassembly.org/), which all browsers can run. The page only has to find the table and start what's inside:

```javascript
const font = await (await fetch('PocketTTF-Light.ttf')).arrayBuffer();
const { program, weights, voices } = readTable(font, 'PTTS');
const { instance } = await WebAssembly.instantiate(program);
```


### Speaking while you type

The letters' appearance changes while you type, so the network has to run on-the-fly at every new letter. To go faster, I preserve the latents of the words that haven't changed in the sentence, and **only rerun the current and last word**:

<div class="figure"><div data-fig="typing"></div><p><b>Figure 4:</b> When you type a character, only the current and last word are rerun through the TTS for preserving consistency while being efficient. The rest of the sentence is cached.</p></div>

On my laptop, updating the sentence takes about 0.05 seconds after you press a key.

## <i class="fas fa-wave"></i> From sound to pictures

### Which word is being said?

Pocket TTS does not predict words or sentence boundaries. However, by analyzing the attention patterns throughout the network, it turns out that one of the 24 _attention heads_ of the transformer happens to learn exactly this pattern, such that at each step of sound, it attends to the tokens of the word being said:

<div class="figure"><div data-fig="attention"></div><p><b>Figure 5:</b> Where this one head looks while the sentence is spoken. The stronger the blue, the more attention.</p></div>

To turn the (continuous) attention patterns into hard word boundaries, we can use a path-finding approach, which can be solved exactly with the _Viterbi_ algorithm: At each step, we either stay on the same word or move to the next one. With $a_t(k)$ the attention on word $k$ at step $t$, we want to keep the path with highest overall attention score:

$$
\max_{k_1 \dots k_T} \sum_t \log a_t(k_t), \quad k_{t+1} - k_t \in \{0, 1\}
$$


### Tall letters

To generate the "tall letters" demo, we measure how loud the generated output audio is, from 0 (silence) to 1, at a 10ms interval. For calibration, we measure the loudness of each word and compute the height of a letter as a fraction of the loudness of the word it belongs to. This is not exact, but yields visually pleasing outputs. As a result, the height $h$ of a character is given by:

$$
h = L_{\text{word}} \left(0.45 + 0.55 \left(\frac{\ell}{\ell_{\max}}\right)^{1.3}\right)
$$

where $L_{\text{word}}$ is the loudness of the word, $\ell$ the one of the letter, and $\ell_{\max}$ the one of the loudest letter in the word. Hence even the quietest letter carries almost half of the height of its word:

<div class="figure"><div data-fig="loud"></div><p><b>Figure 6:</b> In the tall letters demo, the height of a character is determined by its own loudness, and calibrated with the loudness of the word it belongs to.</p></div>

Uniformly scaling a letter up would distort its curves and crossbars. Instead, **only the straight strokes get longer**, and the curves and crossbars just move up:

<div class="figure"><div data-fig="tall"></div><p><b>Figure 7:</b> Three letters at three loudness levels. The curves keep their shape.</p></div>

The width of a letter comes from the time spent on it: If a word takes twice as long as this voice usually needs for a word of that length, it gets twice as wide. As a result, **width illustrates where emphasis is put** in a sentence.

### Vowels

In the _Vowels_ demo style, the colour of a letter corresponds to the vowel being said. To read it from the 32 numbers of a latent, I train a very simple linear classifier, with one matrix $A$ and one offset $b$ to output one out of nine vowels and a background class, "something else", drawn in grey:

$$
p(\text{vowel} \mid z) = \text{softmax}\big(A\,(z - \mu) + b\big)
$$

where $\mu$ is the average latent of the voice. I trained it on 360 sentences said by six different voices. On words and voices left out of the training, the classifier finds the right vowel 78% of the time (a random guess among nine would get 11%). In other words, the vowels are already clustered well enough in Pocket TTS's latent space, even though the model wasn't taught this feature explicitly:

<div class="figure"><div data-fig="vowels"></div><p><b>Figure 8:</b> Each dot is a latent, and its colour is the vowel being said. The 32 numbers are reduced to two with a <em>linear discriminant analysis</em> (LDA): PCA would keep the directions where the latents vary the most, while LDA uses the vowel labels to find the two directions that separate the vowels best. The axes have no unit.</p></div>


## <i class="fas fa-keyboard"></i> But is it a real font?

Unfortunately, **a text editor cannot run a program hidden in a font**. What it does run are _substitution rules_: "When this letter comes after that one, draw this other shape instead". Thus if we want to turn Pocket TTF into a real text editor font, we do not need to output actual sounds, we need a set of such rules to pick up the height of each letter in the same way Pocket TTS predicts it.

### Too many multiplications

**Rules can't multiply.** They can only replace one thing by another, so every possible result must be written down in advance, like a precomputed table of multiplication operations' outputs. Even without the speech decoder, the smallest Pocket TTS (1.9M) still has 730k weights. With 8-bit numbers, each can be multiplied by 256 different values, and each pair needs its own swap, so this would account for **about 190 million entries** in the table:

<div class="figure"><div data-fig="swaps"></div><p><b>Figure 9:</b> The number of swaps required to represent Pocket TTS Light (without its decoder) as rules. For Pocket TTS, this only covers the multiplications, not adding up their results.</p></div>

Quantizing the model weights to lower bits means fewer precomputed results to write down. However, applying naive PTQ on Pocket TTS **severely degrades its performance below 8 bits**:

<div class="figure"><div data-fig="bits"></div><p><b>Figure 10:</b> Correlation between the heights of the words and the ones of normal readings, on 20 sentences. 1 is a perfect match, 0 means no relation.</p></div>

### Training in 2 bits

Instead, we are going to train our own network: It is trained in a quantization-aware fashion, directly with a 2-bit memory. It also doesn't contain any speech decoder as it only needs to predict how tall each letter gets, from the text alone. 

**Architecture.** This is not a smaller Pocket TTS: **there is no transformer and no attention**, only a tiny _recurrent network_ (RNN), similar to a GRU. **Only its memory is in 2 bits.** 

**Training.** For the training data, I made the real Pocket TTS (Anna's voice, in the [Regular size](/portfolio/2026-12-27-pocketttf/#where-do-you-hide-a-neural-network-in-a-font)) read 20,000 sentences, then 2,400 more with stretched words like "sooooo" and 3,000 with words in CAPITALS.

**From network to rules.** The font never contains or runs the actual network, only _all of its precomputed predictions_.

The network reads the text letter by letter, starting from the end, and all it remembers on the way is a tiny memory, encoded with three 2-bit numbers. So at each letter, it only answers one question: "My memory was 001 and I now see a _t_, what should I remember next?" There are $4^3 = 64$ possible memories and 64 possible symbols (letters, capitals, punctuation), so **only 4,096 such questions**. I pass each question through the trained network once, on my laptop, and **write each answer as a rule**:

<div class="figure"><div data-fig="memory"></div><p><b>Figure 11:</b> A real example, read from right to left. The memory starts at 000, and each letter updates it with a single rule, written at the bottom.</p></div>

In the font, a memory is _an invisible character without width_, placed before each letter. So **a text editor can replace it like any other character**.

**From memories to heights.** When reading from the end, a letter can't know what comes before it. So, as in a classic [bidirectional RNN](https://doi.org/10.1109/78.650093), **a second pass then goes from left to right**. At each letter, it looks at the letter, its own memory, and the memory left there by the first pass, so there are $64 \times 64 \times 64$ possible questions. The answer has two parts: **what to remember next**, and a number saying **how tall the letter should be**.

**Why four networks?** With only 64 possible memories, one network can't remember much about a sentence. But naively scaling up the memory **makes the list of rules explode**: For instance, with 12 numbers instead of 3, the first pass alone would need **more than a billion rules**. Instead, I take a _modular approach_ by using four small networks (or _readers_) side by side, each with its own memory. This gives **four times more memory for only four times more rules**, 1.1 million in total. The four are trained together and **their outputs are simply added up** (a bit like the heads of a transformer) so each one is free to focus on something different.

The last few rules compute this sum, and replace the letter by **one of its 14 height variants**, drawn in advance from short to tall.

**Inside the network.** Here are the details of the RNN architecture. With $x$ the current letter (an embedding of 12 numbers) and $m$ the memory, a layer $u$ of 48 hidden units _proposes a new memory_ $n$, and a gate $g$ decides how much of the old one to replace:

$$
\begin{aligned}
u &= \tanh(A\,[x, m] + a) \\
n &= 3\,\sigma(B u + b), \quad g = \sigma(C u + c) \\
m_{\text{next}} &= \text{round}\big((1 - g) \odot m + g \odot n\big)
\end{aligned}
$$

The weights are normal float numbers, as the font never actually needs them. **Only the memory is rounded**, which is what keeps the number of questions small. The same trick was used [to turn RNNs into small state machines](https://arxiv.org/abs/1811.12530) for interpretability. This rounding has no useful gradient, so during training it is simply skipped in the backward pass by using the [_straight-through estimator_](https://arxiv.org/abs/1308.3432).

On 76 new sentences, the final heights have **a correlation of 0.88** with the average of eight real readings. One real reading, compared with the others, gets 0.87.

### The result: Pocket TTF Tall

This box is plain text written in _Pocket TTF Tall_, and **there is no script to generate the letters**, just standard font and glyph replacement rules:

<textarea class="tallbox" rows="2" spellcheck="false" aria-label="Type here to try Pocket TTF Tall">I really want to see the mountains before winter comes.</textarea>

The bold variant of _Pocket TTF Tall_ doesn't get thicker but _wider_ when a word is said slowly, so this is the one to use for emphasis. It has three more readers, trained on the timing of 15,000 of the sentences:

<textarea class="tallbox bold" rows="2" spellcheck="false" aria-label="Type here to try Pocket TTF Tall Bold">I didn't "say" you were stupid.</textarea>

The width is a bit harder to guess: the correlation is 0.76, where one real reading gets 0.85. 

| Font | Weights | Swaps | Web font |
| --- | --- | --- | --- |
| Tall | 14,753 | 1.1 million | 573 KB |
| Tall Bold | 25,818 | 1.9 million | 1.5 MB |

To be clear, _Pocket TTF Tall_ is _not_ Pocket TTS running in your text editor, but **a small network distilled from Pocket TTS** and which can be expressed as standard glyph replacement rules. **It is silent**, only knows how Anna speaks, and always reads a sentence in the same way.

### PocketPal and Equalizer

I also made two other fonts that work in a text editor following the same principles. [Pocket TTF PocketPal](https://huggingface.co/ameroyer/pocket-ttf/blob/main/fonts/Pocket%20TTF%20-%20PocketPal/PocketTTF-PocketPal.ttf) has the same letter heights as Tall, but it also _colours the vowels_ based on how Pocket TTS would say them, and the [PocketPal](https://github.com/ameroyer/pocketpal) at the end of the text moves its mouth as you type. [Pocket TTF Equalizer](https://huggingface.co/ameroyer/pocket-ttf/blob/main/fonts/Pocket%20TTF%20-%20Equalizer/PocketTTF-equalizer.ttf) keeps normal letters and adds _equalizer lights_ above and below them. The height of the bars scales with the loudness, and the colour corresponds to the same vowel sounds as Pocket TTF PocketPal.

<div class="figure"><img src="/files/pocketttf/PocketTTF-PocketPal.gif" width="996" height="237" loading="lazy" alt="Text being typed in Pocket TTF PocketPal: tall letters with coloured vowels, and a small green character that moves its mouth"><p><b>Figure 12:</b> Typing with Pocket TTF PocketPal.</p></div>

<div class="figure"><img src="/files/pocketttf/PocketTTF-equalizer.gif" width="996" height="267" loading="lazy" alt="Text being typed in Pocket TTF Equalizer: normal letters with rows of coloured lights above and below them"><p><b>Figure 13:</b> Typing with Pocket TTF Equalizer.</p></div>

To choose the colours, I recorded Pocket TTS reading many sentences, detected which vowel it says on each letter, and trained a _decision tree_ to guess this vowel from the nearby letters. I checked the result with the [CMU Pronouncing Dictionary](https://github.com/cmusphinx/cmudict), which lists how English words are pronounced. On 778 sentences that the tree was not trained on, **92% of the words have the right colours for all their vowels**. I also used this dictionary to train the model that detects the sounds in the recordings.

<div class="figure"><img src="/files/pocketttf/vowels.png" width="1500" height="800" loading="lazy" alt="Chart of the 12 vowel colours: where each vowel is made in the mouth, its phonetic symbols and example words"><p><b>Figure 14:</b> The 12 vowel colours, based on English phonetics.</p></div>

### Try it

Download [Tall Regular](https://huggingface.co/ameroyer/pocket-ttf/blob/main/fonts/Pocket%20TTF%20-%20Tall/PocketTTF-Tall.ttf) and [Tall Bold](https://huggingface.co/ameroyer/pocket-ttf/blob/main/fonts/Pocket%20TTF%20-%20Tall/PocketTTF-Tall-Bold.ttf) from Hugging Face, open them, and press _Install_. Then pick _Pocket TTF Tall_ in your text editor. If all the letters have the same height, look for an option called _contextual alternates_. On my Mac, the letters keep the colour of the text: the green you see on this page only shows in some programs, like Chrome. The [PocketPal](https://huggingface.co/ameroyer/pocket-ttf/blob/main/fonts/Pocket%20TTF%20-%20PocketPal/PocketTTF-PocketPal.ttf) and [Equalizer](https://huggingface.co/ameroyer/pocket-ttf/blob/main/fonts/Pocket%20TTF%20-%20Equalizer/PocketTTF-equalizer.ttf) fonts can be found on Hugging Face too.


## <i class="fas fa-star"></i> Bonus: Pocket TTF for visualizing accents

The original Pocket TTS was released as _one model per language_. When the French model reads an English sentence, **it does so with a French accent**, while keeping the same voice.

In the demo below, we use this to visualize how pronunciation and rhythm differ across languages (as encoded by Pocket TTS). Pick a sentence, a voice, and two of the six models (English, French, German, Spanish, Italian and Portuguese), then compare how they read it. As before, **wide means slow and tall means loud** in the font.


In addition, the two lines in the middle light up where the readings differ most: **orange for differences in the rhythm, pink for the pronunciation**. There are no hand-written pronunciation rules here. The models share the same decoder, so **we can directly compare their latents**, the same 32 numbers used for the vowel colours above. 

<iframe class="space accents" src="https://ameroyer-pocket-ttf-accents.static.hf.space/?post" title="Pocket TTF Accents demo, on Hugging Face" allow="autoplay" loading="lazy"></iframe>

**How are the differences measured?** A _speech aligner_ (a speech recognition model that already knows the text, and only has to find when each letter is said) first finds when each syllable is said, so that the two readings can be compared syllable by syllable:

- **Rhythm:** I compare **how long and how loud** the syllable is, after removing the overall difference in speed and volume between the two readings.
- **Pronunciation:** I cut the syllable into _three equal parts_ (its beginning, middle and end), and average the latents in each part. I then measure **the distance between the two readings**, along the 12 directions of the latent space that best tell syllables apart (a bit like the LDA of Figure 8).

Two readings by the same model also differ a little, so a syllable only lights up when its difference is **larger than 90% of those between two readings by the same model**.


## <i class="fas fa-comment"></i> More examples of Pocket TTF Tall

Every line in big letters below is plain text in _Pocket TTF Tall_. Press play to compare the font with the real voice.

<link rel="stylesheet" href="/files/pocketttf/examples.css">
<div class="ptx">
<fieldset><legend>Font</legend><label><input type="radio" name="ptx-font" checked>Regular: taller</label><label><input type="radio" name="ptx-font" class="bold">Bold: taller and wider</label></fieldset>
<p class="status" role="status">Press play to hear the same voice say a line. It runs on your device, after an 8 MB download.</p>
<h4>The French, in English</h4>
<div class="two">
<figure><blockquote class="tall">All for one, and one for all!</blockquote><figcaption>Alexandre Dumas, The Three Musketeers</figcaption></figure>
<figure><blockquote class="tall">Hell is other people.</blockquote><figcaption>Jean-Paul Sartre, No Exit</figcaption></figure>
<figure><blockquote class="tall">Man is born free, and everywhere he is in chains.</blockquote><figcaption>Jean-Jacques Rousseau, The Social Contract</figcaption></figure>
<figure><blockquote class="tall">The heart has its reasons, which reason does not know.</blockquote><figcaption>Blaise Pascal, Pensées</figcaption></figure>
</div>
<h4>Same words, other commas</h4>
<p>The voice pauses at a comma, and the words around it change.</p>
<div class="two">
<figure><div class="tall">The panda eats shoots and leaves.</div><figcaption>A healthy diet.</figcaption></figure>
<figure><div class="tall">The panda eats, shoots, and leaves.</div><figcaption>Call the police.</figcaption></figure>
<figure><div class="tall">Let’s eat, Grandma!</div><figcaption>Dinner is ready.</figcaption></figure>
<figure><div class="tall">Let’s eat Grandma!</div><figcaption>Grandma is dinner.</figcaption></figure>
</div>
<h4>One sentence, seven meanings</h4>
<p>Move the quotes to another word, and the meaning changes. The small text says how a person would read it. These lines are always in Bold, where slower means wider.</p>
<div class="say">
<figure><div class="tall">I didn’t say you were stupid.</div><figcaption>No emphasis. A plain fact.</figcaption></figure>
<figure><div class="tall">“I” didn’t say you were stupid.</div><figcaption>Somebody else did.</figcaption></figure>
<figure><div class="tall">I “didn’t” say you were stupid.</div><figcaption>Stop claiming that I did.</figcaption></figure>
<figure><div class="tall">I didn’t “say” you were stupid.</div><figcaption>But I may have thought it.</figcaption></figure>
<figure><div class="tall">I didn’t say “you” were stupid.</div><figcaption>I meant your friend.</figcaption></figure>
<figure><div class="tall">I didn’t say you “were” stupid.</div><figcaption>You still are.</figcaption></figure>
<figure><div class="tall">I didn’t say you were “stupid”.</div><figcaption>I used a nicer word.</figcaption></figure>
</div>
</div>
<script src="/files/pocketttf/examples.js"></script>


## <i class="fas fa-heart"></i> Credits

Pocket TTS is by Kyutai (CC BY 4.0), with its weights rounded to 8 bits here. The voices, Anna and George, come from the VCTK dataset (CC BY 4.0). The letters are based on [Fredoka](https://github.com/hafontia/Fredoka-One) (SIL Open Font License), and therefore all the Pocket TTF fonts keep this license for their letters. The letter timing in Pocket TTF Accents comes from the [MMS forced aligner](https://huggingface.co/MahmoudAshraf/mms-300m-1130-forced-aligner) (CC BY-NC 4.0).
