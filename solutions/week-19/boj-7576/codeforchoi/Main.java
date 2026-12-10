import java.io.*;
import java.util.*;

public class Main {

    private static int[] dr = {-1, 1, 0, 0}; // 상하좌우
    private static int[] dc = {0, 0, -1, 1};

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        int M = Integer.parseInt(st.nextToken());
        int N = Integer.parseInt(st.nextToken());

        int[][] box = new int[N][M];

        Queue<int[]> q = new ArrayDeque<>();

        for(int i = 0; i < N; i++) {
            st = new StringTokenizer(br.readLine());
            for(int j = 0; j < M; j++) {
                box[i][j] = Integer.parseInt(st.nextToken());
                // 익은 토마토들 미리 큐에 넣는다.
                if(box[i][j] == 1) {
                    q.offer(new int[] {i, j});
                }
            }
        }

        while(!q.isEmpty()) {
            int[] cur = q.poll();
            int r = cur[0];
            int c = cur[1];

            for(int d = 0; d < 4; d++) {
                int nr = r + dr[d];
                int nc = c + dc[d];

                if(nr < 0 || nc < 0 || nr >= N || nc >= M) continue;
                if(box[nr][nc] != 0) continue;

                box[nr][nc] = box[r][c] + 1;
                q.offer(new int[] {nr, nc});
            }
        }

        int maxDay = 0;
        for(int i = 0; i < N; i++) {
            for(int j = 0; j < M; j++) {
                int day = box[i][j];
                // 아직 익지 않은 토마토가 있으면 -1
                if(day == 0) {
                    System.out.println(-1);
                    return;
                }
                maxDay = Math.max(maxDay, day);
            }
        }
        System.out.println(maxDay - 1); // 첫날이 1부터 시작해서 -1 해준다.
    }
}