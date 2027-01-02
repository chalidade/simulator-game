// The connections of src/gpu/net.blood: WebTransport and WebSocket, with their answers in the frame input.
// host/native/sound/src/net.rs is the same for the native host, with the same limits and texts. exec.js loads this file at
// the first netOpen.
const OPEN = 100, STREAM = 101, SEND = 102, CLOSE = 103
const CONNECTIONS = 8, DATAGRAMS = 256, DATA = 1 << 20
// Each waiting message also counts these bytes, or a server could send empty ones without an end.
const MESSAGE = 12
// The largest part that a stream gives at once.
const PART = 65536
const ANSWER = 10000

// The address for the browser object of this kind.
function target(kind, text) {
  if (kind > 1) throw Error(kind + ' is not a kind of connection')
  if (!URL.canParse(text)) throw Error('the address is not valid')
  const url = new URL(text), { protocol } = url
  if (url.username || url.password || url.href.includes('#')) throw Error('an address has no user name, password or fragment')
  if (kind === 0) {
    if (protocol !== 'https:') throw Error('WebTransport needs an https address')
    return url.href
  }
  const local = url.hostname === 'localhost' || url.hostname === '127.0.0.1'
  const secure = protocol === 'https:' || protocol === 'wss:'
  if (!secure && !(local && (protocol === 'http:' || protocol === 'ws:'))) {
    throw Error('a WebSocket needs an https or wss address, or http or ws for localhost')
  }
  url.protocol = secure ? 'wss:' : 'ws:'
  return url.href
}

export function net(push) {
  const links = new Map()
  // Connections that did not start, for their closed records.
  let refused = []

  // What a connection has for the app. The first reason stays.
  function inbox() {
    const box = {
      open: undefined, datagrams: [], data: [], size: 0, waiting: 0, told: 0, closed: undefined, readers: [],
      end(code, reason) { box.closed ??= [code, reason || 'the connection failed'] },
      add(stream, bytes) {
        box.data.push([stream, bytes])
        box.size += bytes.length + MESSAGE
      },
      // Waits until the app read enough for one more part.
      async room() { while (box.size > DATA - PART) await new Promise(done => box.readers.push(done)) }
    }
    return box
  }

  function webTransport(url, hash, box) {
    const transport = new WebTransport(url, hash.length ? { serverCertificateHashes: [{ algorithm: 'sha-256', value: hash }] } : {})
    const streams = new Map()
    const timer = setTimeout(() => {
      box.end(0, 'the server did not answer in 10 seconds')
      transport.close()
    }, ANSWER)
    let datagrams
    const ready = transport.ready.then(async () => {
      clearTimeout(timer)
      box.open = transport.datagrams.maxDatagramSize
      transport.datagrams.incomingHighWaterMark = DATAGRAMS
      datagrams = (transport.datagrams.createWritable?.() ?? transport.datagrams.writable).getWriter()
      receive(transport.datagrams.readable.getReader())
    })
    ready.catch(() => {}) // `closed` has the reason.
    transport.closed.then(
      ({ closeCode, reason }) => box.end(closeCode ?? 0, reason || 'the server closed the connection'),
      error => box.end(0, error.message)
    ).finally(() => clearTimeout(timer))
    async function receive(reader) {
      try {
        for (;;) {
          const { value, done } = await reader.read()
          if (done) return
          if (box.datagrams.length === DATAGRAMS) box.datagrams.shift()
          box.datagrams.push(value)
        }
      } catch {} // The connection ended.
    }
    async function read(number, reader) {
      try {
        for (;;) {
          await box.room()
          const { value, done } = await reader.read()
          if (done) break
          box.add(number, value)
        }
      } catch (error) {
        // A reset of the stream is its end too. The end of the connection is not.
        if (error?.source === 'session') return
      }
      box.add(number, new Uint8Array())
    }
    const quiet = promise => promise.catch(() => {})
    let pending = 0
    return {
      stream(number) {
        if (streams.has(number)) throw Error(`the app opened stream ${number} two times`)
        const writer = ready.then(() => transport.createBidirectionalStream()).then(stream => {
          read(number, stream.readable.getReader())
          return stream.writable.getWriter()
        })
        quiet(writer)
        streams.set(number, writer)
      },
      send(number, bytes) {
        if (number === 0) {
          if (pending === DATAGRAMS) return
          pending++
          const sent = () => { pending-- }
          ready.then(() => datagrams.write(bytes)).then(sent, sent)
          return
        }
        if (!streams.has(number)) throw Error(`stream ${number} is not open`)
        box.waiting += bytes.length
        const sent = () => { box.waiting -= bytes.length }
        streams.get(number).then(writer => writer.write(bytes)).then(sent, sent)
      },
      close(reason) {
        clearTimeout(timer)
        transport.close({ closeCode: 0, reason })
      }
    }
  }

  function webSocket(url, hash, box) {
    if (hash.length) throw Error('a WebSocket takes no certificate hash')
    const socket = new WebSocket(url), early = []
    socket.binaryType = 'arraybuffer'
    const timer = setTimeout(() => {
      box.end(0, 'the server did not answer in 10 seconds')
      socket.close()
    }, ANSWER)
    socket.onopen = () => {
      clearTimeout(timer)
      box.open = 0
      for (const bytes of early.splice(0)) socket.send(bytes)
    }
    socket.onmessage = ({ data }) => {
      if (box.closed) return
      const bytes = typeof data === 'string' ? new TextEncoder().encode(data) : new Uint8Array(data)
      if (box.size + bytes.length <= DATA) return box.add(0, bytes)
      box.end(0, 'the app did not read 1 MiB of messages')
      socket.close()
    }
    socket.onclose = ({ code, reason }) => {
      clearTimeout(timer)
      // 1005 and 1006 are not from the server.
      const given = code === 1005 || code === 1006 ? 0 : code
      box.end(given, reason || (given ? 'the server closed the connection' : 'the server went away'))
    }
    return {
      waiting: () => early.reduce((sum, bytes) => sum + bytes.length, socket.bufferedAmount),
      stream() { throw Error('a WebSocket has no streams') },
      send(number, bytes) {
        if (number !== 0) throw Error(`stream ${number} is not open`)
        if (socket.readyState === WebSocket.CONNECTING) early.push(bytes)
        else if (socket.readyState === WebSocket.OPEN) socket.send(bytes)
      },
      close(reason) {
        clearTimeout(timer)
        socket.close(1000, reason)
      }
    }
  }

  // Ends a connection after a wrong call.
  function fail(link, reason) {
    link.box.end(0, reason)
    link.close('')
  }

  return {
    // args: a copy of the words of one call, without the first one.
    run(code, args) {
      const bytes = new Uint8Array(args.buffer), id = args[0]
      const text = (at, count) => new TextDecoder().decode(bytes.subarray(at, at + count))
      const link = links.get(id)
      if (code === OPEN) {
        if (link) return fail(link, `the app opened connection ${id} two times`)
        const hash = bytes.slice(12, 12 + args[2]), at = 12 + hash.length
        try {
          if (links.size === CONNECTIONS) throw Error(`an app has at most ${CONNECTIONS} connections`)
          const url = target(args[1], text(at + 4, args[at >> 2])), box = inbox()
          links.set(id, { box, ...(args[1] === 0 ? webTransport : webSocket)(url, hash, box) })
        } catch (error) { refused.push([id, error.message]) }
        return
      }
      if (!link) return
      try {
        if (code === STREAM) link.stream(args[1])
        else if (code === SEND) link.send(args[1], bytes.subarray(12, 12 + args[2]))
        else if (code === CLOSE) {
          links.delete(id)
          link.close(text(8, args[1]))
        }
      } catch (error) { fail(link, error.message) }
    },
    // The records for the next frame.
    poll() {
      for (const [id, reason] of refused) push(49, closed(id, 0, reason))
      refused = []
      const all = []
      for (const [id, { box }] of links) {
        if (box.open !== undefined) push(48, [id, box.open])
        box.open = undefined
        for (const bytes of box.datagrams) all.push([id, 0, bytes])
        for (const [stream, bytes] of box.data) all.push([id, stream, bytes])
        box.datagrams = []
        box.data = []
        box.size = 0
        for (const read of box.readers.splice(0)) read()
      }
      if (all.length) {
        const block = new Uint8Array(all.reduce((sum, [, , bytes]) => sum + 12 + (bytes.length + 3 & ~3), 0))
        const words = new Uint32Array(block.buffer)
        let at = 0
        for (const [id, stream, bytes] of all) {
          words.set([id, stream, bytes.length], at >> 2)
          block.set(bytes, at + 12)
          at += 12 + (bytes.length + 3 & ~3)
        }
        push(51, [block.length], block)
      }
      for (const [id, { box, waiting }] of links) {
        const count = waiting ? waiting() : box.waiting
        if (count !== box.told) push(50, [id, box.told = count])
        if (box.closed) {
          push(49, closed(id, ...box.closed))
          links.delete(id)
        }
      }
    },
    dispose() {
      for (const link of links.values()) link.close('')
      links.clear()
    }
  }
}

// The payload of record 49.
export function closed(id, code, reason) {
  const text = new Uint8Array(1000), { written } = new TextEncoder().encodeInto(reason, text)
  return [id, code, written, ...new Uint32Array(text.buffer, 0, Math.ceil(written / 4))]
}
