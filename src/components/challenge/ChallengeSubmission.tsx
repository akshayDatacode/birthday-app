import React, { useEffect, useRef, useState } from 'react';
import { Image, Linking, Platform, StyleSheet, TextInput, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as Sharing from 'expo-sharing';
import { RecordingPresets, requestRecordingPermissionsAsync, setAudioModeAsync, useAudioPlayer, useAudioPlayerStatus, useAudioRecorder, useAudioRecorderState } from 'expo-audio';
import { useMusic } from '../../hooks/useMusic';
import { MAX_CHALLENGE_TEXT, type SubmissionMedia } from '../../services/gameEngine';
import { Button } from '../Button';
import { Txt } from '../Typography';
import { colors, fonts, radius } from '../../utils/theme';

/** Preview of a picked/recorded file, with an explicit "share this file" action. */
export function MediaPreview({ media }: { media: SubmissionMedia }) {
  const [note, setNote] = useState('');
  const share = async () => {
    try {
      if (!(await Sharing.isAvailableAsync())) return setNote('Is device par share available nahi hai.');
      await Sharing.shareAsync(media.uri, { dialogTitle: 'Share your submission' });
    } catch { setNote('Share nahi ho paya.'); }
  };
  return (
    <View style={{ gap: 8 }}>
      {media.type === 'photo' ? <Image source={{ uri: media.uri }} style={s.photo} resizeMode="cover" accessibilityLabel="Your photo" />
        : media.type === 'audio' ? <AudioPreview uri={media.uri} />
        : <Txt center>🎬 Video ready</Txt>}
      {Platform.OS !== 'web' ? <Button small variant="ghost" icon="📤" label="Share this file" onPress={share} testID="share-media" /> : null}
      {note ? <Txt variant="small" center>{note}</Txt> : null}
    </View>
  );
}

function AudioPreview({ uri }: { uri: string }) {
  const player = useAudioPlayer(uri);
  const status = useAudioPlayerStatus(player);
  const music = useMusic();
  const release = useRef<null | (() => void)>(null);
  useEffect(() => {
    if (status.playing && !release.current) release.current = music.hold();
    if (!status.playing && release.current) { release.current(); release.current = null; }
  }, [status.playing]);
  useEffect(() => () => release.current?.(), []);
  const toggle = () => {
    if (status.playing) return player.pause();
    if (status.didJustFinish) player.seekTo(0).catch(() => {});
    player.play();
  };
  return <Button small variant="soft" icon={status.playing ? '❚❚' : '▶'} label={status.playing ? 'Pause voice note' : 'Play voice note'} onPress={toggle} />;
}

/** Records only between an explicit Start and Stop tap. */
function Recorder({ onDone }: { onDone: (uri: string) => void }) {
  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const state = useAudioRecorderState(recorder);
  const music = useMusic();
  const release = useRef<null | (() => void)>(null);
  const [note, setNote] = useState('');
  const [blocked, setBlocked] = useState(false);
  const busy = useRef(false);

  const finish = () => {
    release.current?.(); release.current = null;
    setAudioModeAsync({ allowsRecording: false }).catch(() => {});
  };
  // leaving the screen mid-recording: the recorder is disposed by the hook, just restore audio
  useEffect(() => () => { if (release.current) finish(); }, []);

  const toggle = async () => {
    if (busy.current) return;
    busy.current = true;
    try {
      if (state.isRecording) {
        await recorder.stop();
        finish();
        if (recorder.uri) onDone(recorder.uri);
      } else {
        const permission = await requestRecordingPermissionsAsync();
        if (!permission.granted) {
          setBlocked(!permission.canAskAgain);
          setNote('Voice note ke liye microphone permission chahiye. Bina recording ke bhi challenge complete ho sakta hai.');
          return;
        }
        setNote(''); setBlocked(false);
        release.current = music.hold();
        await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
        await recorder.prepareToRecordAsync();
        recorder.record();
      }
    } catch {
      finish();
      setNote('Recording nahi ho payi. Dobara try kijiye.');
    } finally { busy.current = false; }
  };

  return (
    <View style={{ gap: 8 }}>
      <Button small variant={state.isRecording ? 'primary' : 'soft'} icon={state.isRecording ? '⏹' : '🎙️'}
        label={state.isRecording ? `Stop recording (${Math.round(state.durationMillis / 1000)}s)` : 'Record voice note'} onPress={toggle} testID="record-audio" />
      {note ? <Txt variant="small" center>{note}</Txt> : null}
      {blocked && Platform.OS !== 'web' ? <Button small variant="ghost" label="Open settings" onPress={() => Linking.openSettings()} /> : null}
    </View>
  );
}

type Props = {
  controls: { text: boolean; photo: boolean; audio: boolean; video: boolean };
  text: string;
  onText: (t: string) => void;
  media: SubmissionMedia | null;
  onMedia: (m: SubmissionMedia | null) => void;
};

export function ChallengeSubmission({ controls, text, onText, media, onMedia }: Props) {
  const [note, setNote] = useState('');
  // Uses the system picker, which needs no library permission: only the chosen file is shared with the app.
  const pick = async (type: 'photo' | 'video') => {
    try {
      const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: type === 'photo' ? ['images'] : ['videos'], quality: 0.8 });
      if (!r.canceled) { onMedia({ type, uri: r.assets[0].uri }); setNote(''); }
    } catch { setNote('File nahi khul payi. Bina media ke bhi complete kar sakte hain.'); }
  };
  return (
    <View style={{ gap: 10 }}>
      {controls.text ? (
        <TextInput value={text} onChangeText={onText} multiline maxLength={MAX_CHALLENGE_TEXT} placeholder="Yahan likhiye… (optional)"
          placeholderTextColor={colors.textFaint} accessibilityLabel="Your response" testID="challenge-text" style={s.input} />
      ) : null}
      {controls.photo ? <Button small variant="soft" icon="📷" label="Choose a photo" onPress={() => pick('photo')} testID="pick-photo" /> : null}
      {controls.audio ? <Recorder onDone={uri => onMedia({ type: 'audio', uri })} /> : null}
      {controls.video ? <Button small variant="soft" icon="🎬" label="Choose a video" onPress={() => pick('video')} testID="pick-video" /> : null}
      {note ? <Txt variant="small" center>{note}</Txt> : null}
      {media ? (
        <>
          <MediaPreview media={media} />
          <Button small variant="ghost" label="Remove attachment" onPress={() => onMedia(null)} />
        </>
      ) : null}
    </View>
  );
}

const s = StyleSheet.create({
  input: { minHeight: 96, textAlignVertical: 'top', backgroundColor: '#fff', borderRadius: radius.md, borderWidth: 1.5, borderColor: colors.roseGoldLight, padding: 14, fontFamily: fonts.body, fontSize: 15, color: colors.text },
  photo: { width: '100%', height: 200, borderRadius: radius.md },
});
