import AppKit
import Vision

guard CommandLine.arguments.count == 2 else {
    fputs("usage: swift scripts/saliency.swift <input>\n", stderr)
    exit(2)
}

let imageURL = URL(fileURLWithPath: CommandLine.arguments[1])
guard
    let image = NSImage(contentsOf: imageURL),
    let cgImage = image.cgImage(forProposedRect: nil, context: nil, hints: nil)
else {
    fputs("unable to read input image\n", stderr)
    exit(1)
}

let request = VNGenerateObjectnessBasedSaliencyImageRequest()
let handler = VNImageRequestHandler(cgImage: cgImage)
try handler.perform([request])

for (index, object) in (request.results?.first?.salientObjects ?? []).enumerated() {
    print(
        "\(index): x=\(object.boundingBox.origin.x) " +
        "y=\(object.boundingBox.origin.y) " +
        "w=\(object.boundingBox.size.width) " +
        "h=\(object.boundingBox.size.height) " +
        "confidence=\(object.confidence)"
    )
}
