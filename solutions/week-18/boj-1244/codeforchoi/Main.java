import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st;

        int N = Integer.parseInt(br.readLine());
        int[] switches = new int[N + 1];

        st = new StringTokenizer(br.readLine());
        for(int i = 1; i <= N; i++) {
            switches[i] = Integer.parseInt(st.nextToken());
        }

        int students = Integer.parseInt(br.readLine());
        for(int i = 0; i < students; i++) {
            st = new StringTokenizer(br.readLine());
            int gender = Integer.parseInt(st.nextToken());
            int number = Integer.parseInt(st.nextToken());

            // 남학생인 경우
            if(gender == 1) {
                for(int j = number; j <= N; j += number) {
                    switches[j] = 1 - switches[j];
                }
            } else { // 여학생인 경우
                switches[number] = 1 - switches[number];
                int left = number - 1;
                int right = number + 1;

                while(left > 0 && right <= N && switches[left] == switches[right]) {
                    switches[left] = 1 - switches[left];
                    switches[right] = 1 - switches[right];
                    left--;
                    right++;
                }
            }
        }

        StringBuilder sb = new StringBuilder();
        for(int i = 1; i <= N; i++) {
            sb.append(switches[i]);
            if(i % 20 == 0) {
                sb.append("\n");
            } else {
                sb.append(" ");
            }
        }
        sb.setLength(sb.length() - 1);
        System.out.print(sb);
    }
}
