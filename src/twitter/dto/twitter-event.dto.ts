export class TwitterEventDto {
  text: string;
  user: {
    screen_name: string;
  };
  id_str: string;
  created_at: string;
  retweeted_status?: any;
}
