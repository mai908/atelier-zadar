import Foundation
import Vision

struct AssetInput: Decodable {
  let id: String
  let path: String
  let name: String
  let kind: String
  let projectId: String
  let captureDate: String?
}

struct ManifestInput: Decodable {
  let assets: [AssetInput]
}

struct VisualLabel: Encodable {
  let name: String
  let confidence: Float
}

struct VisualNeighbor: Encodable {
  let id: String
  let path: String
  let projectId: String
  let captureDate: String?
  let distance: Float
}

struct VisualRecord: Encodable {
  let id: String
  let path: String
  let name: String
  let projectId: String
  let captureDate: String?
  let labels: [VisualLabel]
  let nearest: [VisualNeighbor]
  let issue: String?
}

struct VisualAnalysis: Encodable {
  let generatedAt: String
  let engine: String
  let imagesScanned: Int
  let analyzedCount: Int
  let failedCount: Int
  let assets: [VisualRecord]
}

struct ScannedAsset {
  let input: AssetInput
  let labels: [VisualLabel]
  let featurePrint: VNFeaturePrintObservation?
  let issue: String?
}

func addNeighbor(
  _ neighbor: VisualNeighbor,
  distance: Float,
  to neighbors: inout [VisualNeighbor],
  limit: Int
) {
  guard neighbors.count < limit || distance < (neighbors.last?.distance ?? .infinity) else {
    return
  }
  neighbors.append(neighbor)
  neighbors.sort { $0.distance < $1.distance }
  if neighbors.count > limit {
    neighbors.removeLast()
  }
}

let arguments = Array(CommandLine.arguments.dropFirst())
let root = URL(fileURLWithPath: FileManager.default.currentDirectoryPath)
let manifestURL = URL(fileURLWithPath: arguments.first ?? "public/media-manifest.json", relativeTo: root)
let outputURL = URL(fileURLWithPath: arguments.dropFirst().first ?? "data/visual-analysis.json", relativeTo: root)
let manifestData = try Data(contentsOf: manifestURL)
let manifest = try JSONDecoder().decode(ManifestInput.self, from: manifestData)
let imageAssets = manifest.assets.filter { $0.kind == "image" }
var scanned: [ScannedAsset] = []
scanned.reserveCapacity(imageAssets.count)

for (index, asset) in imageAssets.enumerated() {
  let imageURL = root.appending(path: "public").appending(path: asset.path)
  let classifier = VNClassifyImageRequest()
  let featureRequest = VNGenerateImageFeaturePrintRequest()
  featureRequest.imageCropAndScaleOption = .centerCrop

  do {
    try VNImageRequestHandler(url: imageURL).perform([classifier, featureRequest])
    let labels = (classifier.results ?? [])
      .prefix(12)
      .map { VisualLabel(name: $0.identifier, confidence: $0.confidence) }
    scanned.append(
      ScannedAsset(
        input: asset,
        labels: labels,
        featurePrint: featureRequest.results?.first,
        issue: featureRequest.results?.first == nil ? "Apple Vision did not return a scene feature print." : nil
      )
    )
  } catch {
    scanned.append(
      ScannedAsset(
        input: asset,
        labels: [],
        featurePrint: nil,
        issue: error.localizedDescription
      )
    )
  }

  if (index + 1) % 50 == 0 || index + 1 == imageAssets.count {
    print("Analyzed \(index + 1)/\(imageAssets.count) images")
  }
}

var nearestNeighbors = Array(repeating: [VisualNeighbor](), count: scanned.count)
for leftIndex in scanned.indices {
  guard let leftFeature = scanned[leftIndex].featurePrint else { continue }
  for rightIndex in (leftIndex + 1)..<scanned.count {
    guard let rightFeature = scanned[rightIndex].featurePrint else { continue }
    var distance: Float = 0
    try leftFeature.computeDistance(&distance, to: rightFeature)
    let leftAsset = scanned[leftIndex].input
    let rightAsset = scanned[rightIndex].input
    addNeighbor(
      VisualNeighbor(
        id: rightAsset.id,
        path: rightAsset.path,
        projectId: rightAsset.projectId,
        captureDate: rightAsset.captureDate,
        distance: distance
      ),
      distance: distance,
      to: &nearestNeighbors[leftIndex],
      limit: 12
    )
    addNeighbor(
      VisualNeighbor(
        id: leftAsset.id,
        path: leftAsset.path,
        projectId: leftAsset.projectId,
        captureDate: leftAsset.captureDate,
        distance: distance
      ),
      distance: distance,
      to: &nearestNeighbors[rightIndex],
      limit: 12
    )
  }
}

let records = scanned.indices.map { index in
  let asset = scanned[index]
  return VisualRecord(
    id: asset.input.id,
    path: asset.input.path,
    name: asset.input.name,
    projectId: asset.input.projectId,
    captureDate: asset.input.captureDate,
    labels: asset.labels,
    nearest: nearestNeighbors[index],
    issue: asset.issue
  )
}
let dateFormatter = ISO8601DateFormatter()
let analysis = VisualAnalysis(
  generatedAt: dateFormatter.string(from: Date()),
  engine: "Apple Vision: VNClassifyImageRequest + VNGenerateImageFeaturePrintRequest",
  imagesScanned: imageAssets.count,
  analyzedCount: scanned.filter { $0.featurePrint != nil }.count,
  failedCount: scanned.filter { $0.issue != nil }.count,
  assets: records
)
let encoder = JSONEncoder()
encoder.outputFormatting = [.prettyPrinted, .sortedKeys]
let analysisData = try encoder.encode(analysis)
try FileManager.default.createDirectory(
  at: outputURL.deletingLastPathComponent(),
  withIntermediateDirectories: true
)
try analysisData.write(to: outputURL, options: .atomic)
print("Saved local visual analysis to \(outputURL.path)")
