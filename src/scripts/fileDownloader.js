import { requireFeature } from 'utils/premium';

import multiDownload from './multiDownload';
import shell from './shell';

export async function download(items) {
    // Varro: offline downloads are a Varro Pass feature (all download buttons route through here)
    if (!await requireFeature('downloads')) return;

    if (!shell.downloadFiles(items)) {
        multiDownload(items.map(function (item) {
            return item.url;
        }));
    }
}
