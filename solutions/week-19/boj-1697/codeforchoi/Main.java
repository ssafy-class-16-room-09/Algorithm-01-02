import java.io.*;
import java.util.*;

public class Main {

    private static final int MAX = 100_000;
    private static final int[] move = {-1, 1, 2};

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        int N = Integer.parseInt(st.nextToken());
        int K = Integer.parseInt(st.nextToken());

        int[] dist = new int[MAX + 1];
        Arrays.fill(dist, -1);

        Queue<Integer> q = new ArrayDeque<>();
        dist[N] = 0;
        q.offer(N);

        while(!q.isEmpty()) {
            int cur = q.poll();

            if(cur == K) {
                System.out.println(dist[cur]);
                return;
            }

            for(int d = 0; d < 3; d++) {
                int next = (d != 2) ? cur + move[d] : cur * move[d];

                if(next < 0 || next > MAX) continue; // 맵을 벗어나는 경우
                if(dist[next] != -1) continue; // 이미 방문한 경우

                dist[next] = dist[cur] + 1;
                q.offer(next);
            }
        }
    }
}