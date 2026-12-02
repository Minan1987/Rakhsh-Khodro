import {
  existsSync,
  mkdirSync,
  readFileSync,
  renameSync,
  statSync,
  writeFileSync,
} from "node:fs";

import {
  dirname,
  join,
  resolve,
} from "node:path";

import {
  fileURLToPath,
} from "node:url";

import {
  spawnSync,
} from "node:child_process";

import ffmpegPath from "ffmpeg-static";

// =====================================================
// Paths
// =====================================================

const scriptDir = dirname(
  fileURLToPath(import.meta.url)
);

const projectRoot = resolve(
  scriptDir,
  ".."
);

const assetsDir = join(
  projectRoot,
  "public",
  "assets"
);

const dataFile = join(
  projectRoot,
  "src",
  "assets",
  "data.js"
);

// =====================================================
// Config
// =====================================================

const videos = [
  {
    input: "promo.mp4",
    output: "promo-web.mp4",
    publicPath:
      "/assets/promo-web.mp4",
  },
  {
    input: "promo3.mp4",
    output: "promo3-web.mp4",
    publicPath:
      "/assets/promo3-web.mp4",
  },
];

const formatMB = (bytes) =>
  `${(
    bytes /
    1024 /
    1024
  ).toFixed(2)} MB`;

const divider = () => {
  console.log(
    "---------------------------------------------"
  );
};

// =====================================================
// Validate
// =====================================================

console.log("");
console.log(
  "============================================="
);
console.log(
  " Rakhsh Khodro - Hero Video Optimizer"
);
console.log(
  "============================================="
);
console.log("");

if (!ffmpegPath) {
  console.error(
    "FFmpeg binary was not found."
  );

  process.exit(1);
}

if (!existsSync(assetsDir)) {
  mkdirSync(
    assetsDir,
    {
      recursive: true,
    }
  );
}

// =====================================================
// Optimize
// =====================================================

let optimizedCount = 0;

for (const video of videos) {
  const inputPath = join(
    assetsDir,
    video.input
  );

  const outputPath = join(
    assetsDir,
    video.output
  );

  divider();

  if (!existsSync(inputPath)) {
    console.warn(
      `SKIP: ${video.input} not found`
    );

    continue;
  }

  const beforeBytes =
    statSync(inputPath).size;

  console.log(
    `Input:  ${video.input}`
  );

  console.log(
    `Before: ${formatMB(
      beforeBytes
    )}`
  );

  const args = [
    "-hide_banner",
    "-y",

    "-i",
    inputPath,

    // Web-friendly Hero settings:
    // max width 1920
    // keep aspect ratio
    // 30fps
    "-vf",
    "scale='min(1920,iw)':-2:force_original_aspect_ratio=decrease,fps=30",

    // H.264 for broad browser compatibility
    "-c:v",
    "libx264",

    // Good balance between size and encode time
    "-preset",
    "medium",

    // Lower = higher quality / larger file
    "-crf",
    "25",

    // Browser-safe pixel format
    "-pix_fmt",
    "yuv420p",

    // Put MP4 metadata at the beginning
    // so playback can begin earlier
    "-movflags",
    "+faststart",

    // Hero is muted, so remove audio entirely
    "-an",

    outputPath,
  ];

  const result =
    spawnSync(
      ffmpegPath,
      args,
      {
        stdio: "inherit",
        windowsHide: true,
      }
    );

  if (
    result.error ||
    result.status !== 0 ||
    !existsSync(outputPath)
  ) {
    console.error(
      `FAILED: ${video.input}`
    );

    if (result.error) {
      console.error(
        result.error.message
      );
    }

    process.exitCode = 1;
    continue;
  }

  const afterBytes =
    statSync(outputPath).size;

  const saved =
    beforeBytes > 0
      ? (
          100 -
          (afterBytes /
            beforeBytes) *
            100
        ).toFixed(1)
      : "0.0";

  console.log("");
  console.log(
    `Output: ${video.output}`
  );

  console.log(
    `After:  ${formatMB(
      afterBytes
    )}`
  );

  console.log(
    `Saved:  ${saved}%`
  );

  optimizedCount += 1;
}

// =====================================================
// Update src/assets/data.js automatically
// =====================================================

divider();

if (
  optimizedCount > 0 &&
  existsSync(dataFile)
) {
  const original =
    readFileSync(
      dataFile,
      "utf8"
    );

  let updated = original;

  updated = updated.replace(
    /\/assets\/promo\.mp4/g,
    "/assets/promo-web.mp4"
  );

  updated = updated.replace(
    /\/assets\/promo3\.mp4/g,
    "/assets/promo3-web.mp4"
  );

  if (updated !== original) {
    const backupFile =
      `${dataFile}.before-video-optimization.bak`;

    if (!existsSync(backupFile)) {
      writeFileSync(
        backupFile,
        original,
        "utf8"
      );
    }

    writeFileSync(
      dataFile,
      updated,
      "utf8"
    );

    console.log(
      "data.js updated automatically."
    );

    console.log(
      "Backup created:"
    );

    console.log(
      "src/assets/data.js.before-video-optimization.bak"
    );
  } else {
    console.log(
      "data.js already uses optimized video paths."
    );
  }
} else if (
  !existsSync(dataFile)
) {
  console.warn(
    "src/assets/data.js was not found."
  );

  console.warn(
    "Update heroSlides manually if needed."
  );
}

// =====================================================
// Done
// =====================================================

console.log("");
console.log(
  "============================================="
);

if (optimizedCount > 0) {
  console.log(
    `DONE: ${optimizedCount} Hero video(s) optimized.`
  );

  console.log("");
  console.log(
    "Generated files:"
  );

  for (const video of videos) {
    const outputPath = join(
      assetsDir,
      video.output
    );

    if (
      existsSync(outputPath)
    ) {
      console.log(
        `  public/assets/${video.output}`
      );
    }
  }

  console.log("");
  console.log(
    "Original MP4 files were NOT deleted."
  );
} else {
  console.log(
    "No videos were optimized."
  );
}

console.log(
  "============================================="
);
console.log("");
