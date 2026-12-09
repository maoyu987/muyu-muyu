import AppKit
import ImageIO
import UniformTypeIdentifiers
import Vision

guard CommandLine.arguments.count == 3 else {
    fputs("usage: swift scripts/crop-salient.swift <input> <output.png>\n", stderr)
    exit(2)
}

let inputURL = URL(fileURLWithPath: CommandLine.arguments[1])
let outputURL = URL(fileURLWithPath: CommandLine.arguments[2])

guard
    let image = NSImage(contentsOf: inputURL),
    let cgImage = image.cgImage(forProposedRect: nil, context: nil, hints: nil)
else {
    fputs("unable to read input image\n", stderr)
    exit(1)
}

let request = VNGenerateObjectnessBasedSaliencyImageRequest()
try VNImageRequestHandler(cgImage: cgImage).perform([request])

guard let salient = request.results?.first?.salientObjects?.max(by: {
    $0.boundingBox.width * $0.boundingBox.height <
        $1.boundingBox.width * $1.boundingBox.height
}) else {
    fputs("no salient object found\n", stderr)
    exit(1)
}

let width = CGFloat(cgImage.width)
let height = CGFloat(cgImage.height)
let box = salient.boundingBox
let paddingX = box.width * 0.06
let paddingY = box.height * 0.06
let minX = max(0, (box.minX - paddingX) * width)
let maxX = min(width, (box.maxX + paddingX) * width)
let minY = max(0, (1 - box.maxY - paddingY) * height)
let maxY = min(height, (1 - box.minY + paddingY) * height)
let cropRect = CGRect(
    x: minX,
    y: minY,
    width: max(1, maxX - minX),
    height: max(1, maxY - minY)
).integral

guard let cropped = cgImage.cropping(to: cropRect) else {
    fputs("unable to crop salient object\n", stderr)
    exit(1)
}

guard let destination = CGImageDestinationCreateWithURL(
    outputURL as CFURL,
    UTType.png.identifier as CFString,
    1,
    nil
) else {
    fputs("unable to create output file\n", stderr)
    exit(1)
}

CGImageDestinationAddImage(destination, cropped, nil)
guard CGImageDestinationFinalize(destination) else {
    fputs("unable to write output file\n", stderr)
    exit(1)
}
