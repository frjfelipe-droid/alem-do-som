// teste: lê o que está escrito numa foto da tela e mede as cores: swift le.swift foto.png ...
import AppKit
import Vision
for f in CommandLine.arguments.dropFirst() {
  guard let im = NSImage(contentsOfFile: f), let c = im.cgImage(forProposedRect: nil, context: nil, hints: nil) else { print(f, "sem foto"); continue }
  let r = VNRecognizeTextRequest(); r.recognitionLevel = .accurate; r.recognitionLanguages = ["pt-BR", "en-US"]
  try? VNImageRequestHandler(cgImage: c).perform([r])
  let t = (r.results ?? []).compactMap { $0.topCandidates(1).first?.string }
  let n = 24; let x = CGContext(data: nil, width: n, height: n, bitsPerComponent: 8, bytesPerRow: n * 4, space: CGColorSpaceCreateDeviceRGB(), bitmapInfo: CGImageAlphaInfo.noneSkipLast.rawValue)!
  x.draw(c, in: CGRect(x: 0, y: 0, width: n, height: n)); let p = x.data!.assumingMemoryBound(to: UInt8.self)
  var s = Set<Int>(), m = 0; for i in 0..<(n * n) { let a = Int(p[i * 4]), b = Int(p[i * 4 + 1]), d = Int(p[i * 4 + 2]); m += a + b + d; s.insert((a >> 4) * 256 + (b >> 4) * 16 + (d >> 4)) }
  print(f, "\(c.width)x\(c.height) brilho \(m / (n * n * 3)) tons \(s.count) |", t.joined(separator: " / "))
}
