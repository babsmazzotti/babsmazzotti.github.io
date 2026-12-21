import { Platform } from 'react-native';
import { Album, Asset, AssetField, MediaLibrary, MediaType, Query } from 'expo-media-library';

export type ScreenshotScan = {
  access: 'all' | 'limited';
  count: number;
  sample: Asset[];
  albumTitle: string | null;
  source: 'album' | 'filename-fallback';
};

const SCREENSHOT_WORDS = [
  'screenshot',
  'screen shot',
  'screen_capture',
  'screen capture',
  'screencapture',
  'schermata',
  'schermate',
  'schermfoto',
  'captura de pantalla',
  "capture d'écran",
  'bildschirmfoto',
  'bildschirmaufnahme',
  'スクリーンショット',
  '스크린샷',
  '屏幕截图',
  '截屏',
];

function normalized(value: string) {
  return value.trim().toLocaleLowerCase();
}

function looksLikeScreenshotName(value: string) {
  const name = normalized(value).replace(/[-_]+/g, ' ');
  return SCREENSHOT_WORDS.some(word => name.includes(normalized(word).replace(/[-_]+/g, ' ')));
}

function evenlySample<T>(items: T[], max = 120): T[] {
  if (items.length <= max) return items;
  const result: T[] = [];
  for (let i = 0; i < max; i += 1) {
    const index = Math.round((i * (items.length - 1)) / (max - 1));
    const item = items[index];
    if (item !== undefined) result.push(item);
  }
  return result;
}

async function findScreenshotAlbum(): Promise<{ album: Album; title: string } | null> {
  const candidates = Platform.OS === 'ios'
    ? await Album.getSmartAlbums()
    : await Album.getAll();

  for (const album of candidates) {
    const title = await album.getTitle();
    if (looksLikeScreenshotName(title)) {
      return { album, title };
    }
  }

  // Some Android vendors expose Screenshots as a normal album even when
  // the first album query does not surface it in the expected place.
  if (Platform.OS === 'ios') {
    const normalAlbums = await Album.getAll();
    for (const album of normalAlbums) {
      const title = await album.getTitle();
      if (looksLikeScreenshotName(title)) {
        return { album, title };
      }
    }
  }

  return null;
}

async function filenameFallback(): Promise<Asset[]> {
  // Fallback only: ask for Asset objects through the documented Query API,
  // then inspect their filenames. This is slower than album detection but
  // avoids relying on vendor-specific folder paths or undocumented constructors.
  const assets = await new Query()
    .eq(AssetField.MEDIA_TYPE, MediaType.IMAGE)
    .limit(10000)
    .orderBy({ key: AssetField.CREATION_TIME, ascending: true })
    .exe();

  const matches: Asset[] = [];
  for (const asset of assets) {
    const filename = await asset.getFilename();
    if (looksLikeScreenshotName(filename)) matches.push(asset);
  }
  return matches;
}

export async function scanScreenshotLibrary(): Promise<ScreenshotScan> {
  const permission = await MediaLibrary.requestPermissions(false, ['photo']);

  if (permission.status !== 'granted' || permission.accessPrivileges === 'none') {
    throw new Error('PHOTO_PERMISSION_DENIED');
  }

  const access = permission.accessPrivileges === 'limited' ? 'limited' : 'all';
  const found = await findScreenshotAlbum();

  if (found) {
    const count = await found.album.getAssetCount();
    const assets = await found.album.getAssets();
    return {
      access,
      count,
      sample: evenlySample(assets),
      albumTitle: found.title,
      source: 'album',
    };
  }

  const screenshots = await filenameFallback();
  return {
    access,
    count: screenshots.length,
    sample: evenlySample(screenshots),
    albumTitle: null,
    source: 'filename-fallback',
  };
}

export async function sampleUris(assets: Asset[], max = 12): Promise<string[]> {
  const selected = evenlySample(assets, max);
  const infos = await Promise.all(selected.map(asset => asset.getInfo()));
  return infos.map(info => info.uri);
}
