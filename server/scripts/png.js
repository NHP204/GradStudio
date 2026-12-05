// Tạo ảnh PNG minh hoạ nhỏ bằng Buffer + node:zlib (không thư viện ảnh) cho ảnh xem trước của seed.
// Hình: nền một màu, "mặt trời" tròn và dải "đồi" phía dưới — minh hoạ, không phải ảnh người thật.
import zlib from 'node:zlib';

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buffer) {
  let c = 0xffffffff;
  for (const byte of buffer) c = CRC_TABLE[(c ^ byte) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  const typeAndData = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(typeAndData));
  return Buffer.concat([length, typeAndData, crc]);
}

function hsl(h, s, l) {
  const a = s * Math.min(l, 1 - l);
  const f = (n) => {
    const k = (n + h / 30) % 12;
    return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))));
  };
  return [f(0), f(8), f(4)];
}

/**
 * PNG RGB 8 bit, màu theo số thứ tự ảnh để mỗi ảnh khác nhau.
 * @param {number} index
 * @param {{width?: number, height?: number}} [size]
 */
export function illustrationPng(index, { width = 160, height = 120 } = {}) {
  const hue = (index * 37) % 360;
  const sky = hsl(hue, 0.45, 0.82);
  const sun = hsl((hue + 40) % 360, 0.8, 0.6);
  const hill = hsl((hue + 180) % 360, 0.35, 0.4);
  const cx = width * 0.7;
  const cy = height * 0.35;
  const r = height * 0.15;

  const raw = Buffer.alloc((width * 3 + 1) * height);
  let offset = 0;
  for (let y = 0; y < height; y += 1) {
    raw[offset] = 0; // bộ lọc dòng: None
    offset += 1;
    const hillTop = height * 0.7 + Math.sin((y + index) / 9) * 2;
    for (let x = 0; x < width; x += 1) {
      const wave = height * 0.68 + Math.sin(x / 14 + index) * height * 0.06;
      let color = sky;
      if ((x - cx) ** 2 + (y - cy) ** 2 <= r * r) color = sun;
      if (y >= Math.min(wave, hillTop)) color = hill;
      raw[offset] = color[0];
      raw[offset + 1] = color[1];
      raw[offset + 2] = color[2];
      offset += 3;
    }
  }

  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header[8] = 8; // bit depth
  header[9] = 2; // màu RGB
  header[10] = 0; // nén deflate
  header[11] = 0; // bộ lọc chuẩn
  header[12] = 0; // không interlace

  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', header),
    chunk('IDAT', zlib.deflateSync(raw)),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}
