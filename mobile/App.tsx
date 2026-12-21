import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import type { Asset } from 'expo-media-library';
import { sampleUris, scanScreenshotLibrary } from './src/screenshots';

type Stage = 'intro' | 'scanning' | 'result' | 'limited' | 'error';

export default function App() {
  const [stage, setStage] = useState<Stage>('intro');
  const [count, setCount] = useState(0);
  const [albumTitle, setAlbumTitle] = useState<string | null>(null);
  const [source, setSource] = useState<'album' | 'filename-fallback'>('album');
  const [previewUris, setPreviewUris] = useState<string[]>([]);
  const [assets, setAssets] = useState<Asset[]>([]);
  const [errorText, setErrorText] = useState('');

  async function startScan() {
    setStage('scanning');
    setErrorText('');

    try {
      const result = await scanScreenshotLibrary();
      setCount(result.count);
      setAlbumTitle(result.albumTitle);
      setSource(result.source);
      setAssets(result.sample);
      setPreviewUris(await sampleUris(result.sample, 6));

      if (result.access === 'limited') {
        setStage('limited');
      } else {
        setStage('result');
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      if (message === 'PHOTO_PERMISSION_DENIED') {
        setErrorText('EXPOSED cannot find your Screenshot album without photo-library access.');
      } else {
        setErrorText(message);
      }
      setStage('error');
    }
  }

  function reset() {
    setCount(0);
    setAlbumTitle(null);
    setPreviewUris([]);
    setAssets([]);
    setStage('intro');
  }

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" />
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.top}>
          <Text style={styles.brand}>EXPOSED</Text>
          <Text style={styles.beta}>MOBILE MVP</Text>
        </View>

        {stage === 'intro' && (
          <View style={styles.hero}>
            <Text style={styles.eyebrow}>YOUR SCREENSHOT WRAPPED</Text>
            <Text style={styles.title}>Your screenshots know too much.</Text>
            <Text style={styles.body}>
              EXPOSED finds your phone’s Screenshot album automatically after you grant photo access.
              You do not have to select images one by one.
            </Text>
            <TouchableOpacity style={styles.primary} onPress={startScan}>
              <Text style={styles.primaryText}>Find my screenshots</Text>
            </TouchableOpacity>
            <Text style={styles.privacy}>
              MVP: the scan runs on the device. Nothing is posted automatically.
            </Text>
          </View>
        )}

        {stage === 'scanning' && (
          <View style={styles.center}>
            <ActivityIndicator size="large" color="#efff4d" />
            <Text style={styles.scanTitle}>Finding your Screenshot album…</Text>
            <Text style={styles.body}>Reading album metadata and building a sample for analysis.</Text>
          </View>
        )}

        {stage === 'limited' && (
          <View style={styles.hero}>
            <Text style={styles.eyebrow}>LIMITED PHOTO ACCESS</Text>
            <Text style={styles.titleSmall}>I can only see part of your library.</Text>
            <Text style={styles.body}>
              I found {count.toLocaleString()} accessible screenshots, but a true Wrapped needs access
              to the whole Screenshot album. You can change photo access in the system permission screen.
            </Text>
            <TouchableOpacity style={styles.primary} onPress={() => setStage('result')}>
              <Text style={styles.primaryText}>See partial scan</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.secondary} onPress={reset}>
              <Text style={styles.secondaryText}>Start again</Text>
            </TouchableOpacity>
          </View>
        )}

        {stage === 'result' && (
          <>
            <View style={styles.hero}>
              <Text style={styles.eyebrow}>SCREENSHOT LIBRARY FOUND</Text>
              <Text style={styles.number}>{count.toLocaleString()}</Text>
              <Text style={styles.resultLabel}>screenshots detected</Text>
              <Text style={styles.body}>
                {albumTitle ? `Album: ${albumTitle}. ` : ''}
                Detection source: {source === 'album' ? 'system album' : 'filename fallback'}.
              </Text>
            </View>

            {previewUris.length > 0 && (
              <View style={styles.previewGrid}>
                {previewUris.map((uri, index) => (
                  <Image key={`${uri}-${index}`} source={{ uri }} style={styles.preview} />
                ))}
              </View>
            )}

            <View style={styles.card}>
              <Text style={styles.eyebrow}>NEXT STEP</Text>
              <Text style={styles.cardTitle}>Build the actual Wrapped.</Text>
              <Text style={styles.body}>
                The automatic album detection is now separated from the classifier. The next module will
                classify a distributed sample from these {assets.length.toLocaleString()} asset references
                into chat, shopping, memes, food, social, travel, work/study and entertainment.
              </Text>
            </View>

            <TouchableOpacity style={styles.secondary} onPress={reset}>
              <Text style={styles.secondaryText}>Scan again</Text>
            </TouchableOpacity>
          </>
        )}

        {stage === 'error' && (
          <View style={styles.hero}>
            <Text style={styles.eyebrow}>SCAN FAILED</Text>
            <Text style={styles.titleSmall}>EXPOSED could not read the library.</Text>
            <Text style={styles.body}>{errorText}</Text>
            <TouchableOpacity style={styles.primary} onPress={startScan}>
              <Text style={styles.primaryText}>Try again</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.secondary}
              onPress={() => Alert.alert('Photo access', 'Open your phone settings and allow EXPOSED access to photos.')}
            >
              <Text style={styles.secondaryText}>Permission help</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#0b0b0d' },
  container: { flexGrow: 1, paddingHorizontal: 20, paddingTop: 16, paddingBottom: 48 },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  brand: { color: '#f7f7f8', fontWeight: '900', letterSpacing: 2, fontSize: 16 },
  beta: {
    backgroundColor: '#efff4d',
    color: '#111',
    fontWeight: '900',
    fontSize: 10,
    overflow: 'hidden',
    borderRadius: 999,
    paddingHorizontal: 9,
    paddingVertical: 6,
  },
  hero: { paddingTop: 58, paddingBottom: 18 },
  center: { flex: 1, minHeight: 520, justifyContent: 'center', alignItems: 'center', gap: 18 },
  eyebrow: { color: '#efff4d', fontWeight: '900', fontSize: 12, letterSpacing: 1.8 },
  title: {
    color: '#f7f7f8',
    fontSize: 58,
    lineHeight: 55,
    letterSpacing: -3.2,
    fontWeight: '900',
    marginTop: 14,
  },
  titleSmall: {
    color: '#f7f7f8',
    fontSize: 42,
    lineHeight: 42,
    letterSpacing: -2,
    fontWeight: '900',
    marginTop: 14,
  },
  body: { color: '#b3b3bd', fontSize: 17, lineHeight: 25, marginTop: 20 },
  privacy: { color: '#767680', fontSize: 12, lineHeight: 18, marginTop: 14 },
  primary: {
    backgroundColor: '#efff4d',
    paddingVertical: 17,
    paddingHorizontal: 20,
    borderRadius: 17,
    alignSelf: 'flex-start',
    marginTop: 28,
  },
  primaryText: { color: '#0b0b0d', fontWeight: '900', fontSize: 16 },
  secondary: {
    backgroundColor: '#222228',
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 17,
    alignSelf: 'flex-start',
    marginTop: 14,
    borderWidth: 1,
    borderColor: '#36363e',
  },
  secondaryText: { color: '#f7f7f8', fontWeight: '800', fontSize: 15 },
  scanTitle: { color: '#f7f7f8', fontWeight: '900', fontSize: 26, textAlign: 'center' },
  number: {
    color: '#f7f7f8',
    fontSize: 82,
    lineHeight: 84,
    letterSpacing: -5,
    fontWeight: '900',
    marginTop: 14,
  },
  resultLabel: { color: '#f7f7f8', fontSize: 23, fontWeight: '800' },
  previewGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 22 },
  preview: { width: '31%', aspectRatio: 0.55, borderRadius: 12, backgroundColor: '#24242a' },
  card: {
    backgroundColor: '#19191f',
    borderRadius: 24,
    padding: 24,
    borderWidth: 1,
    borderColor: '#303038',
    marginTop: 8,
  },
  cardTitle: { color: '#f7f7f8', fontSize: 34, lineHeight: 35, fontWeight: '900', marginTop: 10 },
});
